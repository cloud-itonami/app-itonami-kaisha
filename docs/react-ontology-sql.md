# React UI and encrypted Ontology storage (AWAI-4507)

Status: local / protocol evidence only. **Android 17 Cuttlefish (Awai OS) product acceptance is not done.**
Legal results stay *unreviewed*; nothing here is a legal decision.

## What changed

| Area | Before | Now |
|---|---|---|
| UI | ClojureScript DOM (`ui/kaisha/ui.cljs`) | React 18 + `@osdk/react` 2.96.0 + `@osdk/react-components` 0.74.0 (the pins of `cloud-itonami/itonami-lib` `templates/osdk-react`), `react/` |
| Rules | `src/kaisha/*.cljc` called by the UI | the same files, built as an ESM (`bb rules`, `ui/kaisha/bridge.cljs`) and called through `react/src/rules.ts`. EDN in, JSON out; no rule is duplicated in TypeScript |
| State store | plaintext `localStorage` (`itonami.kaisha.state.v2`) | AES-256-GCM record per `companyId` (`itonami.kaisha.sealed.v1.<companyId>`); ciphertext only |
| Ontology | not wired to the UI | `CorporateDecision` / `RingiApproval` / `CompanyLedgerSnapshot` rows are projected from the state (`react/src/osdk/projection.ts`) and written on-device with the three existing actions; Kaikei's trial balance stays the source of truth (only totals + SHA-256) |
| Upload | none | encrypted pack to `yataverse.com` through the broker only (`yataverse.store` / `awai.fs`, `each-operation`), via `@itonami/series-app/osdk-host` |

`dist/index.html` is React; `dist/legacy.html` is the legacy UI (rollback path, plaintext `localStorage`, unchanged behavior).
Build and test scripts renamed `.mjs` → `.mts` (zero `.mjs` policy): `scripts/build.mts`, `scripts/test-approval-ui.mts`.

## Storage contract (`react/src/storage/`)

- `companyId` is a typed value (`[a-z0-9][a-z0-9-]{1,62}`). The key (HKDF of the per-company store key), the medium slot and the AEAD AAD (`profile|companyId|rev`) all carry it; the state's own `company/id` must equal it on load and save.
- Key custody (`custody.ts`): 32 random bytes per company, wrapped by a non-extractable WebCrypto key in IndexedDB. The raw key exists only in memory. Status `denied` / `unavailable` throws (`KAISHA_STORE_DENIED` / `KAISHA_STORE_UNAVAILABLE`) before anything is read or written.
- Errors are fail-closed and never fall back to plaintext: `AUTH_FAILED` (tamper / wrong key / wrong revision), `COMPANY_MISMATCH`, `ROLLBACK` (revision anchor), `CONFLICT` (concurrent writer), `MALFORMED`.
- The UI locks when the store cannot be opened. The only exception is the explicit `?offline=1` flag plus the "offline-only" button: the state lives in memory, a banner is shown and **nothing is written anywhere** (a legacy plaintext state can be read for the session, never rewritten). A legacy plaintext state is migrated into the encrypted store only on request (the legacy copy is deleted after the sealed write).
- Pin (`osdk/device.ts`): the on-device Foundry host (itonami-lib `osdk-host`, pinned by commit SHA) with the store id derived from the `companyId`; `createSnapshotPinner` seals the snapshot again and uploads through the injected broker. No broker → `KAISHA_STORE_UNAVAILABLE`, nothing is sent. The app never calls `fetch` for yataverse.com.

## Confirmation tiers (kept)

Every ontology write goes through `validateKaishaOperation` (`osdk/semantic-view.mts`) and the host's `$validateOnly` before the write: human-only ringi approval, proposer self-approval ban, `card` tier for the ledger snapshot (the "record snapshot" card; without it the snapshot is skipped), balanced trial balance, `unreviewed` disclosure. A missing trial balance (`empty`) or an unbalanced one (`blocked`) writes nothing. In the UI, ringi approval, representative verification, member permissions, resolutions, accounting steps and reset keep the rules' own confirmation card (`kaisha.approval/preview`).

## Missing upstream contracts (reported, not faked)

1. **Yataverse Ontology SQL has no encrypted on-device write/read.** `app-itonami-yataverse` `src/ontology-sql.mts` / `POST /ontology/v2/sql/<packCid>` is a bounded *read-only* engine over public snapshots; the itonami-lib on-device host has no `sqlQueries` endpoint. So records are stored as sealed AEAD records and read through the typed OSDK client; there is no SQL string anywhere in the app. The Settings screen says so.
2. **Broker handle.** The runtime's way of handing an app the broker is not defined in this repository. `react/src/main.tsx` `resolveBroker()` reads `globalThis.kotobaClientRuntime.broker` (an assumption, covered by the headless test with a fake broker). Until the runtime provides it the pin button is disabled with a visible reason.
3. **Restricted runtime.** `itonami-lib` `templates/osdk-react` stages an opaque-origin iframe with a broker. Kaisha keeps its existing trusted-page profile (`descriptor.json` `profile: trusted-page-v1`); moving to the restricted runtime is a separate decision.
4. **Descriptor `local-state`.** Now `schema: itonami.kaisha.sealed-state.v1`, `version: 3`, adapter `localstorage` (ciphertext only). The runtime's handling of a schema change is not verified.
5. **Key custody on Android.** IndexedDB-wrapped key is the WebView implementation; the Android Keystore binding (ADR-0093) is not implemented.

## Evidence (local / protocol)

See the PR description for exact commands and results. Android 17 Cuttlefish (`Awai OS`) product acceptance: **unverified**. Resume point: build `dist/` (`pnpm run build`), stage it with the shared Tauri shell on the Android VM (`pnpm run build:android`), run `test/react-ui.browser.js` flows in the VM WebView (WebView 157), and confirm IndexedDB key custody and the broker handle there.
