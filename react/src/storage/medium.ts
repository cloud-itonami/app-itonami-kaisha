// Where the device keeps strings. The Yataverse SQL store puts only non-secret pointers and ciphertext
// here (never the state in clear). localStorage in the WebView, a Map in tests.
import { KaishaStoreError } from "./errors.ts";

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
