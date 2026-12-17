# Kaisha MCP App (read-only, AWAI-4506)

A read-only MCP App for **one synthetic company**. It links four sections by typed company ID:
resolutions (`CorporateDecision`), ringi (`RingiApproval`), Kaikei trial balance snapshots
(`CompanyLedgerSnapshot`, Kaikei CSV `科目,区分,金額`, hash in `trialBalanceSha256`) and voucher references.
It reuses the existing Kaisha OSDK (3 object types, 2 links) and does not copy the ledger: only Kaikei's
hash, reference, period and category totals appear. The existing UI (`ui/`, localStorage, `kaisha.app/dispatch`) is untouched.

| File | Role |
|---|---|
| `model.mts` | typed `CompanyId`, `authorizeRead`, deterministic `KAISHA_*` errors, record shapes |
| `projection.mts` | **the one** `projectCompany()`; the tool and the `ui://` resource both call it |
| `ui.mts` | pure `renderKaishaHtml(projection or error)`; no controls, no script, CSP `connect-src 'none'` |
| `server.mts` | in-process JSON-RPC (`initialize`, `tools/list`, `tools/call`, `resources/list`, `resources/read`) |
| `osdk-source.mts` | read-only data source over the existing OSDK client (fetchOne only) |
| `fixture.mts` | synthetic companies, callers and Kaikei voucher index |
| `mcp.json` | host manifest (transport `inprocess-host-bridge`, tool, resource, sandbox, CSP) |

Surface: tool `kaisha.company.read {companyId}` (annotated read-only) and resource
`ui://itonami/kaisha/company?companyId=company:<slug>`. Any other tool or method returns `KAISHA_UNKNOWN_TOOL` / `KAISHA_READ_ONLY`.

## Permission model (synthetic fixture)

Companies `company:synthetic-kaisha-001` (data) and `-002` (isolation target). Every read — tool or raw URI — runs `authorizeRead`, in this fixed order:

1. `companyId` present and typed (`company:<slug>`) → else `KAISHA_COMPANY_ID_REQUIRED` / `KAISHA_COMPANY_ID_INVALID`.
2. The session is bound to exactly one company; any other ID (existing or not) → `KAISHA_CROSS_COMPANY_DENIED`. A wildcard grant does not lift this.
3. An `active` `kaisha:read` grant for `plugin:kaisha` whose scope matches that company → else `KAISHA_PERMISSION_DENIED` (no grant, revoked, unbound or no session).
4. Only then is data loaded (`KAISHA_COMPANY_NOT_FOUND` if the source lacks it).

The session binding and grants come from the host (Itonami `PluginCapabilityGrant`); the app never mints them.
Fixture callers: `readerA`, `readerB`, `noGrant`, `revoked`, `wildcardA` (see `fixture.mts`).

## Voucher references

Supplied references are validated against Kaikei's voucher index and always shown: `verified`, `missing` (well-formed, not in Kaikei),
`hash-mismatch` (Kaikei has another hash; both shown) or `invalid` (malformed ref/hash; raw value shown, clipped to 200 chars).

## Boundaries

No network, no write actions, no `applyAction`, no port 8788, no app-local approval UI or proxy. External operations (AwaiFS, e-Gov, Kaikei live reads)
would go through the shared kotoba-client-runtime broker with per-operation consent; none is used here. Registering `mcp.json` in the Itonami host
(`src/lib/mcp-app-host.ts` consumers) is a separate change in `cloud-itonami/itonami`; no host change is needed by this package.
Not a legal decision: all data is `unreviewed` and synthetic. Android (Awai OS Cuttlefish) product acceptance has not been run.

Run: `cd osdk && pnpm install && pnpm test` (or `pnpm run check`).
