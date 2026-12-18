// Device key custody (ADR-0093: the key never leaves the device and is never sent). The store key is
// 32 random bytes per company. The browser/WebView implementation keeps it wrapped by a
// non-extractable AES-GCM key in IndexedDB; the Android Keystore binding is the production target
// (see docs/react-ontology-sql.md, "Not verified").
import { fromBase64, randomBytes, toBase64, utf8 } from "./bytes.ts";
import { KaishaStoreError } from "./errors.ts";
import { assertCompanyId, type CompanyId } from "./company-id.ts";

export type CustodyStatus = "granted" | "denied" | "unavailable";

export interface KeyCustody {
  status(): Promise<CustodyStatus>;
  /** The 32-byte store key of one company. Throws KAISHA_STORE_DENIED / KAISHA_STORE_UNAVAILABLE. */
  storeKey(companyId: CompanyId): Promise<Uint8Array>;
}

/** In-memory custody for tests and the explicit offline-only mode. */
export class MemoryKeyCustody implements KeyCustody {
  private keys = new Map<string, Uint8Array>();
  current: CustodyStatus;
  constructor(current: CustodyStatus = "granted") { this.current = current; }
  async status() { return this.current; }
  async storeKey(companyId: CompanyId) {
    assertCompanyId(companyId);
    if (this.current === "denied") throw new KaishaStoreError("KAISHA_STORE_DENIED", "the device denied the store key");
    if (this.current === "unavailable") throw new KaishaStoreError("KAISHA_STORE_UNAVAILABLE", "no key custody on this device");
    let k = this.keys.get(companyId);
    if (!k) { k = randomBytes(32); this.keys.set(companyId, k); }
    return Uint8Array.from(k);
  }
}

const DB = "itonami.kaisha.custody.v1";
const open = (idb: IDBFactory): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  const req = idb.open(DB, 1);
  req.onupgradeneeded = () => { req.result.createObjectStore("kv"); };
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
const run = <T,>(db: IDBDatabase, mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    const r = f(db.transaction("kv", mode).objectStore("kv"));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

/** A non-extractable wrapping key in IndexedDB wraps each company's store key at rest. */
export class IndexedDbKeyCustody implements KeyCustody {
  private readonly idb: IDBFactory | undefined;
  constructor(idb: IDBFactory | undefined = globalThis.indexedDB) { this.idb = idb; }
  async status(): Promise<CustodyStatus> {
    if (!this.idb || !globalThis.crypto?.subtle) return "unavailable";
    try { (await open(this.idb)).close(); return "granted"; } catch { return "denied"; }
  }
  async storeKey(companyId: CompanyId): Promise<Uint8Array> {
    assertCompanyId(companyId);
    const st = await this.status();
    if (st === "unavailable") throw new KaishaStoreError("KAISHA_STORE_UNAVAILABLE", "IndexedDB / WebCrypto is not available");
    if (st === "denied") throw new KaishaStoreError("KAISHA_STORE_DENIED", "IndexedDB refused access");
    const db = await open(this.idb!);
    try {
      let wrap = await run<CryptoKey | undefined>(db, "readonly", (s) => s.get("wrap"));
      if (!wrap) {
        wrap = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
        await run(db, "readwrite", (s) => s.put(wrap!, "wrap"));
      }
      const slot = `key:${companyId}`;
      const stored = await run<{ nonce: string; ct: string } | undefined>(db, "readonly", (s) => s.get(slot));
      if (stored) {
        const raw = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(stored.nonce), additionalData: utf8(slot) }, wrap, fromBase64(stored.ct));
        return new Uint8Array(raw);
      }
      const key = randomBytes(32);
      const nonce = randomBytes(12);
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, additionalData: utf8(slot) }, wrap, key));
      await run(db, "readwrite", (s) => s.put({ nonce: toBase64(nonce), ct: toBase64(ct) }, slot));
      return key;
    } catch (e) {
      if (e instanceof KaishaStoreError) throw e;
      throw new KaishaStoreError("KAISHA_STORE_DENIED", "the store key could not be opened");
    } finally { db.close(); }
  }
}
