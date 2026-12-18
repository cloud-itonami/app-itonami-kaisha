// The Kaisha state on encrypted Yataverse Ontology SQL (AWAI-4507).
//
//   state (EDN) --chunks--> entities of one `yataverse.ontology.snapshot/v2` private snapshot
//     --sealPrivateSnapshotV2 (per-page AES-256-GCM, key = HKDF(device store key, company))--> CARv2 pack
//     --canonical broker, yataverse.store / awai.fs upload (per-operation consent)--> yataverse.com
//   load: download (or the ciphertext copy this device kept) --> openPrivateSnapshotV2SqlTables
//     --> SELECT ... FROM entities WHERE entity_key = @company   (client-side, read-only Ontology SQL)
//
// The key never leaves the device: yataverse.com stores and returns ciphertext only, and the SQL runs
// here. The state is never written in clear. When key custody, the broker, consent or the remote is
// unavailable the store throws and writes nothing; there is no fallback. The device keeps only a
// non-secret pointer {rev, packId}, a revision anchor (rollback) and a ciphertext copy of the pack.
//
// Gap, reported rather than faked (docs/react-ontology-sql.md): the snapshot/v2 entity schema is the
// code-index one (class, name, domain, rel_path, ...), not a Kaisha OaC schema, and the unauthenticated
// Drive pack route has no mutable "latest" pointer, so a second device cannot discover the newest pack.
import {
  CidLink, ExactF64, encodeRawBlock, encodeUtf8, executeSql, openPrivateSnapshotV2SqlTables, sealPrivateSnapshotV2,
  type EntityRecord,
} from "../../../vendor/yataverse/snapshot-v2.js";
import { deriveRawKey, fromBase64, fromUtf8, sha256Hex, toBase64, utf8 } from "./bytes.ts";
import { assertCompanyId, type CompanyId } from "./company-id.ts";
import type { KeyCustody } from "./custody.ts";
import { KaishaStoreError } from "./errors.ts";
import type { CipherMedium } from "./medium.ts";

export const SQL_PROFILE = "itonami.kaisha.yataverse-sql.v1";
export const POINTER_PREFIX = "itonami.kaisha.sqlptr.v1.";
export const CACHE_PREFIX = "itonami.kaisha.sqlpack.v1.";
export const ANCHOR_PREFIX = "itonami.kaisha.anchor.v1.";
export const STATE_CLASS = ":kaisha/StateChunk";
export const CHUNK_BYTES = 1024; // base64 into rel_path: 1368 characters per row
// The snapshot's schema CID: the code-index ontology the upstream engine ships; Kaisha has no OaC schema yet.
const SCHEMA_CID = "bafyreidurzpnqfjdxzxnzeipdebipkmkushheiu7t5mm24sba6xu6b7cwy";

/** The pack protocol of yataverse.com (Drive packs): content-addressed ciphertext, no state, no keys. */
export interface PackTransport {
  /** Upload and read back; resolves to the pack id (SHA-256 hex of the bytes). */
  publish(bytes: Uint8Array): Promise<string>;
  /** Download; the bytes must hash to the id. */
  download(id: string): Promise<Uint8Array>;
}

export interface YataverseSqlStoreOptions {
  companyId: CompanyId;
  /** Pointer, anchor and ciphertext copy. Never receives the state in clear. */
  medium: CipherMedium;
  custody: KeyCustody;
  /** null when the runtime provides no broker: every operation then fails closed. */
  transport: PackTransport | null;
  /** The company id inside a state (read through the rules). It must equal companyId on load and save. */
  companyIdOf: (stateEdn: string) => string | null;
}

export type LoadResult = { kind: "empty" } | { kind: "ok"; stateEdn: string; rev: number };

interface Pointer { v: 1; rev: number; packId: string }

function parsePointer(text: string): Pointer {
  let p: Partial<Pointer>;
  try { p = JSON.parse(text); } catch { throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "the pack pointer is not JSON"); }
  if (!p || p.v !== 1 || !Number.isSafeInteger(p.rev) || (p.rev as number) < 1 || typeof p.packId !== "string" || !/^[a-f0-9]{64}$/.test(p.packId) || Object.keys(p).length !== 3) {
    throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "not a pack pointer");
  }
  return p as Pointer;
}

/** Network and broker failures, mapped to store codes. Nothing in the message carries state. */
function remoteError(e: unknown): KaishaStoreError {
  if (e instanceof KaishaStoreError) return e;
  const m = String((e as { message?: unknown })?.message ?? e);
  if (/not approved|cancelled/.test(m)) return new KaishaStoreError("KAISHA_STORE_CONSENT_DENIED", "the operation was not approved");
  if (/not eligible|not supported|trusted consent host|descriptor/.test(m)) return new KaishaStoreError("KAISHA_STORE_BROKER_UNAVAILABLE", "the broker does not offer this operation");
  return new KaishaStoreError("KAISHA_STORE_REMOTE_FAILED", "the pack protocol failed");
}

/** State text to snapshot rows. Every row carries the company id (entity_key), the revision (tx_epoch)
 * and the chunk count and digest of the whole state, so a dropped or swapped row is detected. */
export async function stateToEntities(companyId: string, rev: number, stateEdn: string): Promise<EntityRecord[]> {
  const bytes = utf8(stateEdn);
  const digest = `sha256:${await sha256Hex(bytes)}`;
  const total = Math.max(1, Math.ceil(bytes.length / CHUNK_BYTES));
  const source = new CidLink(encodeRawBlock(encodeUtf8(`${SQL_PROFILE}|${companyId}`)).cid, ":cid/source-form");
  const out: EntityRecord[] = [];
  for (let i = 0; i < total; i++) {
    const chunk = toBase64(bytes.subarray(i * CHUNK_BYTES, (i + 1) * CHUNK_BYTES));
    out.push({
      eid: BigInt(i + 1), entityClass: STATE_CLASS, name: String(i).padStart(6, "0"), domain: `${SQL_PROFILE}|rev:${rev}`,
      relPath: chunk, byteSize: BigInt(chunk.length), lineCount: BigInt(total), symbolCount: 0n, exportCount: 0n,
      commentRatio: ExactF64.fromNumber(0), isPureForm: false, hasExports: false, sourceCid: source, txEpoch: BigInt(rev),
      entityKey: companyId, externalId: digest,
    });
  }
  return out;
}

export class YataverseSqlStore {
  private rev = 0;
  private loaded = false;
  private readonly o: YataverseSqlStoreOptions;
  constructor(o: YataverseSqlStoreOptions) { assertCompanyId(o.companyId); this.o = o; }

  get companyId(): CompanyId { return this.o.companyId; }
  get revision(): number { return this.rev; }

  /** The 32-byte key of the snapshot's per-page AEAD: HKDF of the device store key, bound to the company. */
  private async key(): Promise<Uint8Array> {
    const status = await this.o.custody.status();
    if (status === "denied") throw new KaishaStoreError("KAISHA_STORE_DENIED", "key custody denied");
    if (status === "unavailable") throw new KaishaStoreError("KAISHA_STORE_UNAVAILABLE", "key custody unavailable");
    return deriveRawKey(await this.o.custody.storeKey(this.o.companyId), `${SQL_PROFILE}|${this.o.companyId}`);
  }
  private transport(): PackTransport {
    if (!this.o.transport) throw new KaishaStoreError("KAISHA_STORE_BROKER_UNAVAILABLE", "no Kotoba client-runtime broker");
    return this.o.transport;
  }
  private async anchor(): Promise<number> {
    const n = Number(await this.o.medium.get(ANCHOR_PREFIX + this.o.companyId));
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }
  private async pointer(): Promise<Pointer | null> {
    const text = await this.o.medium.get(POINTER_PREFIX + this.o.companyId);
    return text === null ? null : parsePointer(text);
  }

  async load(): Promise<LoadResult> {
    const key = await this.key(); // custody is checked first, even when nothing is stored
    const ptr = await this.pointer();
    if (!ptr) { this.rev = 0; this.loaded = true; return { kind: "empty" }; }
    if (ptr.rev < (await this.anchor())) throw new KaishaStoreError("KAISHA_STORE_ROLLBACK", "an older pointer than this device has seen");
    const { bytes: pack, remote } = await this.packBytes(ptr);
    const state = await this.read(pack, key, ptr);
    if (remote) await this.o.medium.put(CACHE_PREFIX + this.o.companyId, toBase64(pack)); // ciphertext, kept only once it opened
    this.rev = ptr.rev; this.loaded = true;
    return { kind: "ok", stateEdn: state, rev: ptr.rev };
  }

  /** The ciphertext copy when it still hashes to the pointer; otherwise a download through the broker. */
  private async packBytes(ptr: Pointer): Promise<{ bytes: Uint8Array; remote: boolean }> {
    const cached = await this.o.medium.get(CACHE_PREFIX + this.o.companyId);
    if (cached !== null) {
      try {
        const bytes = fromBase64(cached);
        if ((await sha256Hex(bytes)) === ptr.packId) return { bytes, remote: false };
      } catch { /* a damaged copy is ignored; the pack is fetched again */ }
    }
    try { return { bytes: await this.transport().download(ptr.packId), remote: true }; } catch (e) { throw remoteError(e); }
  }

  private async read(pack: Uint8Array, key: Uint8Array, ptr: Pointer): Promise<string> {
    let rows: Record<string, unknown>[];
    try {
      const handle = await openPrivateSnapshotV2SqlTables(pack, key, {});
      rows = executeSql(handle, "SELECT name, rel_path, external_id, line_count, tx_epoch, domain FROM entities WHERE entity_key = @company AND class = @cls ORDER BY name", {
        basisCid: handle.basisCid, parameters: { company: this.o.companyId, cls: STATE_CLASS }, resultRowLimit: 100_000,
      }).rows;
    } catch (e) {
      if (e instanceof KaishaStoreError) throw e;
      throw new KaishaStoreError("KAISHA_STORE_AUTH_FAILED", "the pack does not open with this device key");
    }
    if (rows.length === 0) throw new KaishaStoreError("KAISHA_STORE_COMPANY_MISMATCH", "the pack holds no state of this company");
    const digest = String(rows[0]!.external_id);
    const total = Number(rows[0]!.line_count);
    const epoch = Number(rows[0]!.tx_epoch);
    if (epoch < (await this.anchor())) throw new KaishaStoreError("KAISHA_STORE_ROLLBACK", "an older revision than this device has seen");
    if (epoch !== ptr.rev) throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "the pack revision differs from the pointer");
    if (rows.length !== total) throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "state chunks are missing");
    const parts: Uint8Array[] = [];
    for (const [i, r] of rows.entries()) {
      if (r.name !== String(i).padStart(6, "0") || r.external_id !== digest || Number(r.line_count) !== total || Number(r.tx_epoch) !== epoch || r.domain !== `${SQL_PROFILE}|rev:${epoch}`) {
        throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "state chunks do not belong together");
      }
      try { parts.push(fromBase64(String(r.rel_path))); } catch { throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "a state chunk is not base64"); }
    }
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
    if (`sha256:${await sha256Hex(all)}` !== digest) throw new KaishaStoreError("KAISHA_STORE_AUTH_FAILED", "the state does not match its digest");
    let text: string;
    try { text = fromUtf8(all); } catch { throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "the state is not text"); }
    if (this.o.companyIdOf(text) !== this.o.companyId) throw new KaishaStoreError("KAISHA_STORE_COMPANY_MISMATCH", "the state belongs to another company");
    return text;
  }

  /** Seal as a new revision, upload it through the broker (consent per operation, read back), then move the pointer. On any error nothing changed. */
  async save(stateEdn: string): Promise<number> {
    if (!this.loaded) throw new KaishaStoreError("KAISHA_STORE_CONFLICT", "load before save");
    if (this.o.companyIdOf(stateEdn) !== this.o.companyId) throw new KaishaStoreError("KAISHA_STORE_COMPANY_MISMATCH", "the state belongs to another company");
    const key = await this.key();
    const transport = this.transport();
    const onDisk = (await this.pointer())?.rev ?? 0;
    if (onDisk !== this.rev) throw new KaishaStoreError("KAISHA_STORE_CONFLICT", "another writer saved first");
    const rev = this.rev + 1;
    const sealed = await sealPrivateSnapshotV2({
      keyBytes32: key, snapshotEpoch: BigInt(rev), oacSchemaCid: new CidLink(SCHEMA_CID, ":cid/ontology"),
      entities: await stateToEntities(this.o.companyId, rev, stateEdn), edges: [],
    });
    const pack = sealed.carv2.archiveBytes;
    let packId: string;
    try { packId = await transport.publish(pack); } catch (e) { throw remoteError(e); }
    if (packId !== (await sha256Hex(pack))) throw new KaishaStoreError("KAISHA_STORE_REMOTE_FAILED", "the stored pack id differs from the sealed bytes");
    await this.o.medium.put(CACHE_PREFIX + this.o.companyId, toBase64(pack));
    await this.o.medium.put(POINTER_PREFIX + this.o.companyId, JSON.stringify({ v: 1, rev, packId } satisfies Pointer));
    await this.o.medium.put(ANCHOR_PREFIX + this.o.companyId, String(rev));
    this.rev = rev;
    return rev;
  }
}
