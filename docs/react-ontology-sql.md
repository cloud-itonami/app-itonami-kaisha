# React UI and encrypted Yataverse Ontology SQL storage (AWAI-4507)

Status: local / protocol evidence only. **Android 17 Cuttlefish (Awai OS) product acceptance is not done.**
Legal results stay *unreviewed*; nothing here is a legal decision.

## What changed

| Area | Before | Now |
|---|---|---|
| UI | ClojureScript DOM (`ui/kaisha/ui.cljs`) | React 18 + `@osdk/react` 2.96.0 + `@osdk/react-components` 0.74.0, `react/` |
| Rules | `src/kaisha/*.cljc` called by the UI | the same files, built as an ESM (`bb rules`, `ui/kaisha/bridge.cljs`) and called through `react/src/rules.ts`. No rule is duplicated in TypeScript |
| State store | plaintext `localStorage` | **an encrypted `yataverse.ontology.snapshot/v2` private pack, read with Ontology SQL on the device** (below) |
| Ontology | not wired to the UI | `CorporateDecision` / `RingiApproval` / `CompanyLedgerSnapshot` rows are projected from the state and written on-device with the three existing actions; Kaikei's trial balance stays the source of truth (totals + SHA-256 only) |
| Broker | assumed global `kotobaClientRuntime.broker` (**wrong, removed**) | built by the app from its own descriptor with the canonical runtime (`react/src/broker.ts`) |

`dist/index.html` is React; `dist/legacy.html` is the legacy UI (rollback path, plaintext `localStorage`, unchanged).

## Storage path (`react/src/storage/yataverse-sql-store.ts`)

```
save:  state (EDN) -> rows of one snapshot/v2 private snapshot (entity_key = companyId, tx_epoch = revision, 1 KiB chunks)
       -> sealPrivateSnapshotV2: per-page AES-256-GCM, random 96-bit IV, DAG-CBOR AAD, CARv2, comparator :opaque-unordered
       -> broker: yataverse.store / awai.fs  PUT /awai-drive/v1/packs/<sha256>  (consent for this operation), read-back GET (consent)
       -> only then: pointer {rev, packId}, revision anchor and a ciphertext copy move on the device
load:  ciphertext copy, or broker GET (consent) -> sha256 must equal packId
       -> openPrivateSnapshotV2SqlTables + executeSql
          SELECT name, rel_path, external_id, line_count, tx_epoch, domain FROM entities WHERE entity_key = @company AND class = @cls ORDER BY name
       -> checks: chunk count, same revision/digest in every row, revision == pointer >= anchor, state digest, company id inside the state
```

- The upstream code is reused, not re-implemented: `vendor/yataverse/snapshot-v2.js` is a bundle of `private-pages.mts`, `sql-table-adapter.mts`, `codec.mts` and `ontology-sql.mts` from `network-awai/app-itonami-yataverse` at the revision in `vendor/yataverse/PINS.json` (sha256 checked by `react/test/vendor.test.mts`). Only `node:crypto` (sha256 through `@noble/hashes`), `node:zlib` (unencrypted block frames, never reached) and `Buffer` are replaced, in `react/vendor-yataverse.mts`. Regenerate: `node react/vendor-yataverse.mts <checkout>`.
- The key is `HKDF(device store key of the company, "itonami.kaisha.yataverse-sql.v1|companyId")`. The device store key stays in `custody.ts` (non-extractable WebCrypto wrap in IndexedDB; ADR-0093: it is never sent). The SQL runs on the device, so yataverse.com sees ciphertext only.
- The transport is the existing Drive pack protocol (`createPackClient` of itonami-lib `osdk-host`: sha256 id, receipt check, independent read-back). The unauthenticated Drive route accepted the sealed pack in a local check with the upstream `parseCar` + `verifyBlock` (5 blocks verified).
- Errors are fail-closed and never fall back to plaintext or to a local-only save: `KAISHA_STORE_{UNAVAILABLE,DENIED}` (key custody), `BROKER_UNAVAILABLE`, `CONSENT_DENIED`, `REMOTE_FAILED`, `AUTH_FAILED` (tamper / wrong key), `COMPANY_MISMATCH`, `ROLLBACK`, `CONFLICT`, `MALFORMED`, `PACK_MISSING`. A failed save leaves the pointer, the anchor, the copy and the screen unchanged, and the approval card shows the reason.
- The UI locks when the store cannot be opened. The only exception is the explicit `?offline=1` flag plus the "offline-only" button: memory only, a banner, **nothing is written anywhere**.

### Consequence of per-operation consent

Every save is an upload plus an independent read-back, and the descriptor says `consent: each-operation`, so each saved change shows two approval dialogs (and a download after the ciphertext copy is gone). That is the contract as written; a session or batch consent would be an upstream decision, not an app-local approval UI.

## Broker boundary (`react/src/broker.ts`)

There is no global handle. `createKaishaBroker(runtime)` takes the canonical runtime's `createClientConsentHost` and `createClientOperationBroker` (itonami-lib `vendor/kotoba-client-runtime.js`, aliased in `react/build.mts` because the package does not export it) and builds the broker from `scripts/descriptor.mts` (the same data `dist/descriptor.json` is written from). It returns `null`, never throws, when the page has no trusted document or the runtime refuses the descriptor; no broker means no upload and no download. Host integration point: load `kotoba-client-consent.css` (copied to `dist/`) and allow `https://yataverse.com` in `connect-src` (`web/index.html` and `src-tauri/tauri.conf.json`; the legacy page keeps `connect-src 'none'`).

Found while wiring it: the pinned runtime rejects an operation that carries a `disclosure` key (`invalid-operation`), so the earlier descriptor was never valid for it. `runtimeDescriptor()` strips `disclosure` for the broker; `descriptor.json` keeps it for the release and the foreign-information page. `react/test/broker.test.mts` runs the real runtime's `clientRuntimeProblems` / `effectiveClientOperations` on both forms.

## Confirmation tiers (kept)

Every ontology write goes through `validateKaishaOperation` (`osdk/semantic-view.mts`) and the host's `$validateOnly` first: human-only ringi approval, proposer self-approval ban, `card` tier for the ledger snapshot, balanced trial balance, `unreviewed` disclosure. A missing trial balance writes nothing. In the UI, ringi approval, representative verification, member permissions, resolutions, accounting steps and reset keep the rules' own confirmation card.

## Missing upstream contracts (reported, not faked)

1. **No Kaisha OaC schema for snapshot/v2.** The entity columns are the code-index ones (`class, name, domain, rel_path, ...`). The state is chunked into `:kaisha/StateChunk` rows and the snapshot's schema CID is the one the upstream tests use. A real Kaisha ontology (typed company/officer/meeting tables) needs an OaC schema and a `writeSnapshotV2` projection upstream.
2. **`PUT /ontology/v2/private-packs/<packCid>` needs a write credential** (write token / CACAO / OAuth / x402), which an app that holds no secrets (ADR-0093) does not have. The pack therefore goes to the Drive pack route that the owner approved on 2026-12-06 and that the descriptor declares. Using `private-packs` needs a per-device credential flow upstream.
3. **No route returns the raw private pack by CID**, and `POST /ontology/v2/private-sql/<packCid>` resolves the key **on the server** (`FOUNDRY_PRIVATE_SNAPSHOT_V2_KEYS`), which contradicts "the key never leaves the device". The app runs the SQL on the device instead.
4. **No mutable "latest pack" pointer.** Drive packs are content-addressed, so the newest pack id lives only in the device pointer; a second device or a reinstall cannot find it (`load` then reports an empty store). The e2ee head routes (`/awai-drive/v1/e2ee-heads/`) are CACAO-authenticated and not wired here.
5. **Restricted runtime.** itonami-lib `templates/osdk-react` stages an opaque-origin iframe with a broker. Kaisha keeps the `trusted-page-v1` profile; moving is a separate decision.
6. **Key custody on Android.** The IndexedDB-wrapped key is the WebView implementation; the Android Keystore binding (ADR-0093) is not implemented.
7. **Descriptor `local-state`** is now `itonami.kaisha.yataverse-sql.v1`, version 4 (pointer, anchor and ciphertext copy). The runtime's handling of a schema change is not verified.

## Evidence (local / protocol)

See the PR description for commands and results. The protocol server in the tests is a local stand-in for the Drive route (PUT checks the id and content type, GET returns the bytes); it is not yataverse.com. Android 17 Cuttlefish (`Awai OS`) product acceptance: **unverified**. Resume point: `pnpm run build`, stage `dist/` with the shared Tauri shell on the Android VM (`pnpm run build:android`), run `test/react-ui.browser.js` flows in the VM WebView (WebView 157), and confirm IndexedDB key custody, the consent dialogs and the pack round trip against a staging yataverse there.
