import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { createKaishaOnDevice } from "../on-device.mts";
import { $Actions } from "../sdk/dist/index.js";
import {
  FIXTURE_CALLERS, FIXTURE_COMPANIES, SYNTHETIC_COMPANY_A, SYNTHETIC_COMPANY_B, SYNTHETIC_TRIAL_BALANCE_CSV, SYNTHETIC_TRIAL_BALANCE_SHA256, fixtureDataSource,
} from "./fixture.mts";
import { KAISHA_ERROR_CODES, KAISHA_TOOL_NAMES, parseCompanyId } from "./model.mts";
import { createOsdkSource } from "./osdk-source.mts";
import { projectCompany } from "./projection.mts";
import { companyResourceUri, createKaishaMcpServer, KAISHA_TOOLS } from "./server.mts";

const server = createKaishaMcpServer(fixtureDataSource);
const call = (caller: any, companyId: unknown) =>
  server.handle({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "kaisha.company.read", arguments: companyId === undefined ? {} : { companyId } } }, caller) as Promise<any>;
const read = (caller: any, uri: string) => server.handle({ jsonrpc: "2.0", id: 2, method: "resources/read", params: { uri } }, caller) as Promise<any>;

test("synthetic fixture Kaikei hash matches the CSV", () => {
  assert.equal(createHash("sha256").update(SYNTHETIC_TRIAL_BALANCE_CSV).digest("hex"), SYNTHETIC_TRIAL_BALANCE_SHA256);
});

test("valid synthetic read returns four linked sections with company, period, hashes and provenance", async () => {
  const r = await call(FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A);
  assert.equal(r.result.isError, false);
  const v = r.result.structuredContent;
  assert.equal(v.company.companyId, SYNTHETIC_COMPANY_A);
  assert.deepEqual(Object.keys(v.sections), ["resolutions", "ringi", "trialBalances", "vouchers"]);
  assert.deepEqual([v.counts.resolutions, v.counts.ringi, v.counts.trialBalances, v.counts.vouchers], [2, 1, 1, 4]);
  for (const items of Object.values(v.sections) as any[][]) for (const it of items) {
    assert.equal(it.companyId, SYNTHETIC_COMPANY_A);
    assert.ok(it.provenance.source && it.provenance.ref);
  }
  assert.equal(v.sections.ringi[0].linkedResolutionId, "dec-001-a");
  const tb = v.sections.trialBalances[0];
  assert.deepEqual(tb.accountingPeriod, { fiscalPeriod: "FY2026", start: "2026-04-01", end: "2027-03-31" });
  assert.equal(tb.provenance.sha256, SYNTHETIC_TRIAL_BALANCE_SHA256);
  assert.equal(tb.balanced, true);
  assert.match(v.sections.resolutions[0].provenance.sha256, /^[0-9a-f]{64}$/);
  assert.deepEqual(JSON.parse(JSON.stringify(v)), v, "serializable");
  assert.deepEqual(await call(FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A), r, "deterministic");
});

test("the tool and the ui:// resource use the same projection", async () => {
  const direct = await projectCompany(fixtureDataSource, FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A);
  const viaTool = (await call(FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A)).result.structuredContent;
  assert.deepEqual(viaTool, direct);
  const html = (await read(FIXTURE_CALLERS.readerA, companyResourceUri(SYNTHETIC_COMPANY_A))).result.contents[0].text as string;
  const { renderKaishaHtml } = await import("./ui.mts");
  assert.equal(html, renderKaishaHtml(direct), "resource HTML is a pure function of the same projection");
  // The UI shows every item the projection has.
  for (const sec of Object.values(direct.sections)) for (const it of sec as any[]) assert.ok(html.includes(it.provenance.ref.replace(/&/g, "&amp;")));
});

test("UI displays company identity, period, source hash and the read-only state", async () => {
  const html = (await read(FIXTURE_CALLERS.readerA, companyResourceUri(SYNTHETIC_COMPANY_A))).result.contents[0].text as string;
  for (const s of [SYNTHETIC_COMPANY_A, "FY2026", "2026-04-01", "2027-03-31", SYNTHETIC_TRIAL_BALANCE_SHA256, "kaikei:trial-balance:synthetic-kaisha-001:fy2026", "SYNTHETIC fixture", "read-only", "Resolutions", "Ringi", "Voucher references"]) {
    assert.ok(html.includes(s), `UI lacks ${s}`);
  }
  assert.ok(!/<(form|button|input|textarea|select|script|a)\b/i.test(html), "no mutation controls, scripts or links");
});

test("missing / invalid / mismatched voucher references are visible, with the supplied reference and hash", async () => {
  const v = (await call(FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A)).result.structuredContent;
  const states = Object.fromEntries(v.sections.vouchers.map((x: any) => [x.suppliedRef, x.state]));
  assert.deepEqual(states, {
    "kaikei:voucher:synthetic-kaisha-001:0001": "verified",
    "kaikei:voucher:synthetic-kaisha-001:0002": "missing",
    "kaikei:voucher:synthetic-kaisha-001:0003": "hash-mismatch",
    "not a voucher ref": "invalid",
  });
  assert.equal(v.counts.vouchersNotVerified, 3);
  const html = (await read(FIXTURE_CALLERS.readerA, companyResourceUri(SYNTHETIC_COMPANY_A))).result.contents[0].text as string;
  for (const state of ["missing", "hash-mismatch", "invalid"]) assert.ok(html.includes(`data-voucher-state="${state}"`));
  assert.ok(html.includes("NOT VERIFIED: missing") && html.includes("kaikei:voucher:synthetic-kaisha-001:0002") && html.includes("b".repeat(64)));
  assert.ok(html.includes("not a voucher ref") && html.includes("zz"));
});

test("typed company ID is required and validated on every read", async () => {
  assert.equal((await call(FIXTURE_CALLERS.readerA, undefined)).result.structuredContent.error.code, KAISHA_ERROR_CODES.COMPANY_ID_REQUIRED);
  for (const bad of ["synthetic-kaisha-001", "company:", "company:A B", 7]) {
    assert.equal((await call(FIXTURE_CALLERS.readerA, bad)).result.structuredContent.error.code, KAISHA_ERROR_CODES.COMPANY_ID_INVALID);
  }
  assert.throws(() => parseCompanyId("x"), /typed ID/);
});

test("cross-company reads are denied by tool and by raw resource URI, even with a wildcard grant", async () => {
  for (const caller of [FIXTURE_CALLERS.readerA, FIXTURE_CALLERS.wildcardA]) {
    const t = (await call(caller, SYNTHETIC_COMPANY_B)).result;
    assert.equal(t.isError, true);
    assert.equal(t.structuredContent.error.code, KAISHA_ERROR_CODES.CROSS_COMPANY_DENIED);
    assert.equal(JSON.stringify(t).includes("dec-002-a"), false, "no data of the other company leaks");
    const u = (await read(caller, companyResourceUri(SYNTHETIC_COMPANY_B))).result.contents[0].text as string;
    assert.ok(u.includes(KAISHA_ERROR_CODES.CROSS_COMPANY_DENIED) && !u.includes("dec-002-a"));
  }
  // A nonexistent company is indistinguishable from another company for a bound caller.
  assert.equal((await call(FIXTURE_CALLERS.readerA, "company:does-not-exist")).result.structuredContent.error.code, KAISHA_ERROR_CODES.CROSS_COMPANY_DENIED);
  assert.equal((await call(FIXTURE_CALLERS.readerB, SYNTHETIC_COMPANY_A)).result.structuredContent.error.code, KAISHA_ERROR_CODES.CROSS_COMPANY_DENIED);
  // URI tampering: extra params, other paths and a template without a company never read anything.
  for (const uri of [`${companyResourceUri(SYNTHETIC_COMPANY_A)}&companyId=${SYNTHETIC_COMPANY_B}`, "ui://itonami/kaisha/other", "ui://itonami/kaisha/company/../x"]) {
    assert.equal((await read(FIXTURE_CALLERS.readerA, uri)).error.data.code, KAISHA_ERROR_CODES.RESOURCE_URI_INVALID);
  }
  const bare = (await read(FIXTURE_CALLERS.readerA, "ui://itonami/kaisha/company")).result.contents[0].text as string;
  assert.ok(bare.includes(KAISHA_ERROR_CODES.COMPANY_ID_REQUIRED));
});

test("missing, absent, revoked or unbound permission is denied deterministically", async () => {
  for (const caller of [FIXTURE_CALLERS.noGrant, FIXTURE_CALLERS.revoked, { principalId: "p", boundCompanyId: null, grants: [] }, undefined]) {
    const r = (await call(caller, SYNTHETIC_COMPANY_A)).result;
    assert.equal(r.isError, true);
    assert.deepEqual(r.structuredContent, { schema: "kaisha.company-view/v1", ok: false, readOnly: true, error: { code: KAISHA_ERROR_CODES.PERMISSION_DENIED, message: r.structuredContent.error.message } });
    const html = (await read(caller as any, companyResourceUri(SYNTHETIC_COMPANY_A))).result.contents[0].text as string;
    assert.ok(html.includes(`data-error-code="${KAISHA_ERROR_CODES.PERMISSION_DENIED}"`) && !html.includes("dec-001-a"));
  }
  assert.deepEqual(await call(FIXTURE_CALLERS.noGrant, SYNTHETIC_COMPANY_A), await call(FIXTURE_CALLERS.noGrant, SYNTHETIC_COMPANY_A));
});

test("tool surface is read-only", async () => {
  const list = (await server.handle({ jsonrpc: "2.0", id: 3, method: "tools/list" }, FIXTURE_CALLERS.readerA)) as any;
  assert.deepEqual(list.result.tools.map((t: any) => t.name), [...KAISHA_TOOL_NAMES]);
  assert.equal(KAISHA_TOOLS.length, 1);
  assert.ok(list.result.tools.every((t: any) => t.annotations.readOnlyHint === true && t.annotations.destructiveHint === false));
  for (const name of ["kaisha.decision.record", "kaisha.ringi.approve", "kaisha.ledger.import", "record-corporate-decision"]) {
    const r = (await server.handle({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name, arguments: { companyId: SYNTHETIC_COMPANY_A } } }, FIXTURE_CALLERS.readerA)) as any;
    assert.equal(r.error.data.code, KAISHA_ERROR_CODES.UNKNOWN_TOOL);
  }
  const w = (await server.handle({ jsonrpc: "2.0", id: 5, method: "resources/write", params: {} }, FIXTURE_CALLERS.readerA)) as any;
  assert.equal(w.error.data.code, KAISHA_ERROR_CODES.READ_ONLY);
  const before = JSON.stringify(FIXTURE_COMPANIES);
  await call(FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A);
  assert.equal(JSON.stringify(FIXTURE_COMPANIES), before, "reads do not mutate the fixture");
});

test("mcp sources make no network or write calls", async () => {
  const dir = new URL(".", import.meta.url);
  const src = readdirSync(dir).filter((f) => f.endsWith(".mts") && !f.endsWith(".test.mts")).map((f) => [f, readFileSync(new URL(f, dir), "utf8")] as const);
  for (const [f, text] of src) {
    assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|node:(http|https|net|dgram|tls|child_process|fs)|https?:\/\/|applyAction|8788/.test(text.replace(/\/\/.*$/gm, "")), `${f} has an external/write reference`);
  }
  const realFetch = globalThis.fetch;
  let attempts = 0;
  globalThis.fetch = (() => { attempts++; throw new Error("network forbidden"); }) as any;
  try {
    await call(FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A);
    await read(FIXTURE_CALLERS.readerA, companyResourceUri(SYNTHETIC_COMPANY_A));
  } finally { globalThis.fetch = realFetch; }
  assert.equal(attempts, 0);
});

test("the existing Kaisha OSDK (on-device host) feeds the same projection as the fixture", async () => {
  const device = await createKaishaOnDevice({ keyBytes: randomBytes(32), storeId: "kaisha-mcp-test" });
  const a = FIXTURE_COMPANIES[0]!;
  const apply = (action: any, p: object) => (device.client as any)(action).applyAction(p, { $returnEdits: true });
  for (const d of a.decisions) await apply($Actions.recordCorporateDecision, d);
  for (const r of a.ringi) await apply($Actions.approveKaishaRingi, r);
  for (const s of a.snapshots) await apply($Actions.importTrialBalanceSnapshot, s);
  const registry = [{
    companyId: a.companyId, displayName: a.displayName, companyType: a.companyType, synthetic: a.synthetic,
    decisionIds: a.decisions.map((d) => d.decisionId), ringiIds: a.ringi.map((r) => r.approvalId), snapshotIds: a.snapshots.map((s) => s.snapshotId),
    kaikeiMeta: a.kaikeiMeta, kaikeiVoucherIndex: a.kaikeiVoucherIndex,
  }];
  const osdk = createOsdkSource(device.client, registry);
  const fromOsdk = await projectCompany(osdk, FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A);
  const fromFixture = await projectCompany(fixtureDataSource, FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_A);
  assert.deepEqual({ ...fromOsdk, source: "x" }, { ...fromFixture, source: "x" });
  assert.equal(fromOsdk.source, "osdk:itonami-kaisha");
  assert.equal(device.host.getNetworkAttemptCount(), 0);
  const denied = await projectCompany(osdk, FIXTURE_CALLERS.readerA, SYNTHETIC_COMPANY_B).catch((e) => e.code);
  assert.equal(denied, KAISHA_ERROR_CODES.CROSS_COMPANY_DENIED);
});
