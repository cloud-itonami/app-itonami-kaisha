# Kaisha

Follow the workspace-level AGENTS.md (Kotoba end-user app contract, Linear tracking) and network-awai/awai-os AGENTS.md (Figma design first, Awai design system, app ownership).

- Domain rules live in `src/kaisha/*.cljc` as pure functions. The UI and the Tauri host only call them; do not duplicate a rule in JS or Rust.
- Every legal rule cites a source in `kaisha.law/sources` (e-Gov law API response, revision ID and sha256, stored under `docs/evidence/`). Do not add a rule without a fetched, hashed source. The pack is unreviewed; never present a result as a legal decision, and return `:undetermined` instead of guessing for unsupported cases.
- The app sends only encrypted pins: `descriptor.json` declares `yataverse.store` / `awai.fs` `upload` and `download` (owner approval 2026-12-06; recipient AWAI Network LLC, US) and the CSP allows only https://yataverse.com. Any other future external operation (AwaiFS, e-Gov, kaikei) must go through the canonical kotoba-client-runtime broker with per-operation consent; never add an app-local approval UI or proxy.
- Internal roles never prove representative authority. Keep `:unverified` until the register has been checked.
- Run `bb test` (and `clojure -M:test`) before every commit. Check Japanese and English at phone width.
- Government-procedure rules and rule packs come from network-awai/app-itonami-egov, vendored at a pinned revision in `vendor/egov/` (sha256 in `PINS.json`, checked by tests). Never edit the vendored files here; fix egov first, then update the pin. Kaisha only maps its company and officer records onto egov inputs (`kaisha.procedures`).
- Never read, request or store the 12-digit individual number (My Number). Identity and signing use card certificates only (owner decision 2026-11-18).

## On-device OSDK host and encrypted pins (2026-12-06)

Owner decision: the Foundry v2 API runs on the device, and yataverse.com stores only ciphertext.
`osdk/on-device.mts` serves Kaisha's ontology through `@itonami/series-app/osdk-host`
(cloud-itonami/itonami-lib, pinned by commit SHA in `osdk/package.json`). The official `@osdk/client`
talks to it over a virtual origin. `pin()` seals the whole store into one encrypted pack and uploads
it to `https://yataverse.com/awai-drive/v1/packs/<sha256>` through the canonical broker
(`yataverse.store` / `awai.fs` `upload` and `download`). Both are declared in `descriptor.json` (scripts/build.mts). The foreign-information page `https://disclosures.awai.network/network.itonami.kaisha/foreign-info.html#us` and the public list of sending must name AWAI Network LLC before release.
## React UI and encrypted storage (AWAI-4507)

- `react/` is the production UI (`dist/index.html`). The legacy ClojureScript UI stays at `dist/legacy.html` as the rollback path until parity is signed off; delete it only in a follow-up.
- Legal, approval and accounting rules stay in `src/kaisha/*.cljc`. React calls them only through `ui/kaisha/bridge.cljs` (`bb rules`); never re-implement a rule in TypeScript.
- The React UI never writes the state in plaintext. `react/src/storage/yataverse-sql-store.ts` seals it as an encrypted `yataverse.ontology.snapshot/v2` pack (per-page AES-256-GCM, companyId-bound key), uploads it only through the broker the app builds from its own descriptor (`react/src/broker.ts`; there is no global handle), and reads it back with Ontology SQL on the device. The vendored upstream code is `vendor/yataverse/` (pinned; regenerate with `react/vendor-yataverse.mts`, never edit). When key custody, the broker, consent or the remote is unavailable the UI locks; the only plaintext path is the explicit `?offline=1` mode, which writes nothing at all.
- Writes to the ontology use the three existing OSDK actions through `validateKaishaOperation`; uploads go only through the canonical broker (`yataverse.store` / `awai.fs`). See `docs/react-ontology-sql.md` for the missing upstream contracts.
