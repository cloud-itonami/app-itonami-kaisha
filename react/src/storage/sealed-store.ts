// Encrypted storage of the Kaisha state. Only AES-256-GCM ciphertext reaches the medium; there is no
// code path that writes the state in clear. When the key custody is denied or unavailable the store
// throws; it never falls back to plaintext (AWAI-4507; ADR-0093).
//
//   state (EDN) --AES-256-GCM, key = HKDF(storeKey, "kaisha.state|companyId")-->
//   {v, profile, companyId, rev, nonce, ct}   AAD = profile|companyId|rev
//
// companyId isolation: the key, the medium slot and the AAD all carry the companyId, and the state's
// own company id must equal it. A revision anchor refuses older records (rollback).
import { aesOpen, aesSeal, deriveAesKey, fromBase64, fromUtf8, randomBytes, toBase64, utf8 } from "./bytes.ts";
import { assertCompanyId, type CompanyId } from "./company-id.ts";
import type { KeyCustody } from "./custody.ts";
import { KaishaStoreError } from "./errors.ts";

export const SEALED_PROFILE = "itonami.kaisha.sealed-state.v1";
export const SLOT_PREFIX = "itonami.kaisha.sealed.v1.";
export const ANCHOR_PREFIX = "itonami.kaisha.anchor.v1.";

/** Holds strings only. The store hands it ciphertext envelopes, never state. */
export interface CipherMedium {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export class MemoryMedium implements CipherMedium {
  readonly data = new Map<string, string>();
  async get(k: string) { return this.data.get(k) ?? null; }
  async put(k: string, v: string) { this.data.set(k, v); }
}

export class WebStorageMedium implements CipherMedium {
  private readonly storage: Storage;
  constructor(storage: Storage) { this.storage = storage; }
  async get(k: string) {
    try { return this.storage.getItem(k); } catch { throw new KaishaStoreError("KAISHA_STORE_UNAVAILABLE", "storage cannot be read"); }
  }
  async put(k: string, v: string) {
    try { this.storage.setItem(k, v); } catch { throw new KaishaStoreError("KAISHA_STORE_UNAVAILABLE", "storage cannot be written"); }
  }
}

interface Envelope { v: 1; profile: string; companyId: string; rev: number; nonce: string; ct: string }

function parseEnvelope(text: string): Envelope {
  let e: Partial<Envelope>;
  try { e = JSON.parse(text); } catch { throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "not JSON"); }
  if (!e || e.v !== 1 || e.profile !== SEALED_PROFILE || typeof e.companyId !== "string" || !Number.isSafeInteger(e.rev) || (e.rev as number) < 1
      || typeof e.nonce !== "string" || typeof e.ct !== "string" || Object.keys(e).length !== 6) {
    throw new KaishaStoreError("KAISHA_STORE_MALFORMED", `not a ${SEALED_PROFILE} record`);
  }
  return e as Envelope;
}

export type LoadResult = { kind: "empty" } | { kind: "ok"; stateEdn: string; rev: number };

export interface SealedStoreOptions {
  companyId: CompanyId;
  medium: CipherMedium;
  custody: KeyCustody;
  /** The company id inside a state (read through the rules). It must equal companyId on load and save. */
  companyIdOf: (stateEdn: string) => string | null;
}

export class SealedStateStore {
  private rev = 0;
  private loaded = false;
  private readonly o: SealedStoreOptions;
  constructor(o: SealedStoreOptions) { assertCompanyId(o.companyId); this.o = o; }

  get companyId(): CompanyId { return this.o.companyId; }
  get revision(): number { return this.rev; }

  private async key(): Promise<CryptoKey> {
    const status = await this.o.custody.status();
    if (status === "denied") throw new KaishaStoreError("KAISHA_STORE_DENIED", "key custody denied");
    if (status === "unavailable") throw new KaishaStoreError("KAISHA_STORE_UNAVAILABLE", "key custody unavailable");
    return deriveAesKey(await this.o.custody.storeKey(this.o.companyId), `kaisha.state|${this.o.companyId}`);
  }
  private aad(rev: number, companyId = this.o.companyId) { return utf8(`${SEALED_PROFILE}|${companyId}|${rev}`); }
  private async anchor(): Promise<number> {
    const n = Number(await this.o.medium.get(ANCHOR_PREFIX + this.o.companyId));
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }

  async load(): Promise<LoadResult> {
    const key = await this.key(); // custody is checked first, even when nothing is stored
    const text = await this.o.medium.get(SLOT_PREFIX + this.o.companyId);
    if (text === null) { this.rev = 0; this.loaded = true; return { kind: "empty" }; }
    const env = parseEnvelope(text);
    if (env.companyId !== this.o.companyId) throw new KaishaStoreError("KAISHA_STORE_COMPANY_MISMATCH", "record belongs to another company");
    let plain: string;
    try {
      plain = fromUtf8(await aesOpen(key, fromBase64(env.nonce), this.aad(env.rev), fromBase64(env.ct)));
    } catch { throw new KaishaStoreError("KAISHA_STORE_AUTH_FAILED", "the record does not open with this device key"); }
    if (env.rev < (await this.anchor())) throw new KaishaStoreError("KAISHA_STORE_ROLLBACK", "an older record than this device has seen");
    if (this.o.companyIdOf(plain) !== this.o.companyId) throw new KaishaStoreError("KAISHA_STORE_COMPANY_MISMATCH", "the state belongs to another company");
    this.rev = env.rev; this.loaded = true;
    return { kind: "ok", stateEdn: plain, rev: env.rev };
  }

  /** Seal and write. Resolves to the new revision; on any error nothing was written. */
  async save(stateEdn: string): Promise<number> {
    if (!this.loaded) throw new KaishaStoreError("KAISHA_STORE_CONFLICT", "load before save");
    if (this.o.companyIdOf(stateEdn) !== this.o.companyId) throw new KaishaStoreError("KAISHA_STORE_COMPANY_MISMATCH", "the state belongs to another company");
    const key = await this.key();
    const stored = await this.o.medium.get(SLOT_PREFIX + this.o.companyId);
    const onDisk = stored === null ? 0 : parseEnvelope(stored).rev;
    if (onDisk !== this.rev) throw new KaishaStoreError("KAISHA_STORE_CONFLICT", "another writer saved first");
    const rev = this.rev + 1;
    const nonce = randomBytes(12);
    const ct = await aesSeal(key, nonce, this.aad(rev), utf8(stateEdn));
    const env: Envelope = { v: 1, profile: SEALED_PROFILE, companyId: this.o.companyId, rev, nonce: toBase64(nonce), ct: toBase64(ct) };
    await this.o.medium.put(SLOT_PREFIX + this.o.companyId, JSON.stringify(env));
    await this.o.medium.put(ANCHOR_PREFIX + this.o.companyId, String(rev));
    this.rev = rev;
    return rev;
  }
}
