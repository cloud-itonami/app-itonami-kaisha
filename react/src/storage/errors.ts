export type StoreErrorCode =
  | "KAISHA_STORE_UNAVAILABLE"      // the key custody or the medium cannot be used; never falls back to plaintext
  | "KAISHA_STORE_DENIED"           // the device refused the key (permission denied)
  | "KAISHA_STORE_AUTH_FAILED"      // ciphertext was changed, or belongs to another key / company / revision
  | "KAISHA_STORE_COMPANY_MISMATCH" // the record or the state belongs to another companyId
  | "KAISHA_STORE_ROLLBACK"         // an older revision than the one this device has already seen
  | "KAISHA_STORE_CONFLICT"         // another writer saved first (expected revision differs)
  | "KAISHA_STORE_MALFORMED"        // not a sealed Kaisha record
  | "KAISHA_STORE_INVALID_COMPANY_ID"
  | "KAISHA_STORE_BROKER_UNAVAILABLE" // no canonical Kotoba broker: nothing is sent, nothing is read from yataverse.com
  | "KAISHA_STORE_CONSENT_DENIED"     // the person (or the descriptor) refused this operation
  | "KAISHA_STORE_REMOTE_FAILED"      // yataverse.com did not answer as the pack protocol requires
  | "KAISHA_STORE_PACK_MISSING"       // the pointer names a pack that is neither cached nor downloadable
  | "KAISHA_STORE_PLAINTEXT_REFUSED"
  | "KAISHA_STORE_STATE_INVALID";

export class KaishaStoreError extends Error {
  readonly code: StoreErrorCode;
  constructor(code: StoreErrorCode, message?: string) {
    super(message ?? code);
    this.name = "KaishaStoreError";
    this.code = code;
  }
}
