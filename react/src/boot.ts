// Opens the encrypted store before the first paint. Outcomes:
//   ready   - state loaded from the encrypted Yataverse SQL pack (or the fictional sample on first run); every save is a new sealed pack
//   locked  - the store cannot be opened; nothing is shown from, or written to, localStorage
//   offline - the explicit opt-in (?offline=1 + button): in-memory only, nothing is written anywhere
import type { Broker } from "@itonami/series-app/osdk-host";
import { initialState, parseState, stateJson } from "./rules.ts";
import { assertCompanyId, type CompanyId } from "./storage/company-id.ts";
import { type KeyCustody } from "./storage/custody.ts";
import { KaishaStoreError } from "./storage/errors.ts";
import { WebStorageMedium, type CipherMedium } from "./storage/medium.ts";
import { YataverseSqlStore } from "./storage/yataverse-sql-store.ts";
import { brokerPackTransport } from "./broker.ts";

export const LEGACY_KEYS = ["itonami.kaisha.state.v2", "itonami.kaisha.state.v1"] as const;
export const ACTIVE_COMPANY_KEY = "itonami.kaisha.company.v1";
export const DEFAULT_COMPANY_ID = "fixture-kk";

export const companyIdOf = (stateEdn: string): string | null => {
  try { return stateJson(stateEdn).company["company/id"] ?? null; } catch { return null; }
};

export interface BootEnv {
  storage: Storage;
  custody: KeyCustody;
  medium?: CipherMedium;
  /** The broker the app built from its descriptor (src/broker.ts), or null when the page cannot host one. */
  broker?: Broker | null;
  offlineFlag: boolean;
}

export type BootResult =
  | { kind: "ready"; store: YataverseSqlStore; custody: KeyCustody; companyId: CompanyId; stateEdn: string; legacy: string | null; broker: Broker | null }
  | { kind: "locked"; code: string; offlineAllowed: boolean; legacy: string | null }
  | { kind: "offline"; stateEdn: string };

/** A legacy plaintext state, read only (never written back, never logged). */
export function readLegacy(storage: Storage): string | null {
  for (const key of LEGACY_KEYS) {
    try { const parsed = parseState(storage.getItem(key) ?? ""); if (parsed) return parsed; } catch { /* unreadable: ignore */ }
  }
  return null;
}
export function removeLegacy(storage: Storage): void {
  for (const key of LEGACY_KEYS) { try { storage.removeItem(key); } catch { /* ignore */ } }
}

export async function boot(env: BootEnv): Promise<BootResult> {
  const legacy = readLegacy(env.storage);
  let companyId: CompanyId;
  try {
    const stored = env.storage.getItem(ACTIVE_COMPANY_KEY) ?? DEFAULT_COMPANY_ID;
    assertCompanyId(stored);
    companyId = stored;
  } catch (e) {
    return { kind: "locked", code: (e as KaishaStoreError).code ?? "KAISHA_STORE_UNAVAILABLE", offlineAllowed: env.offlineFlag, legacy: null };
  }
  const store = new YataverseSqlStore({ companyId, medium: env.medium ?? new WebStorageMedium(env.storage), custody: env.custody, transport: brokerPackTransport(env.broker ?? null), companyIdOf });
  try {
    const loaded = await store.load();
    if (loaded.kind === "empty") {
      return { kind: "ready", store, custody: env.custody, companyId, stateEdn: initialState(), legacy, broker: env.broker ?? null };
    }
    const valid = parseState(loaded.stateEdn);
    if (!valid) throw new KaishaStoreError("KAISHA_STORE_MALFORMED", "the decrypted state is not a Kaisha state");
    return { kind: "ready", store, custody: env.custody, companyId, stateEdn: valid, legacy: null, broker: env.broker ?? null };
  } catch (e) {
    const code = e instanceof KaishaStoreError ? e.code : "KAISHA_STORE_UNAVAILABLE";
    return { kind: "locked", code, offlineAllowed: env.offlineFlag, legacy };
  }
}

/** The explicit offline-only mode. Starts from the legacy plaintext state when there is one. */
export function openOffline(legacy: string | null): BootResult {
  return { kind: "offline", stateEdn: legacy ?? initialState() };
}
