import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { PACK_CAPABILITY, PACK_SERVICE, YATAVERSE_ORIGIN, parseCarV1Single, type Broker } from "@itonami/series-app/osdk-host";
import { $Objects } from "../../osdk/sdk/dist/index.js";
import { createDevice } from "../src/osdk/device.ts";
import { projectState } from "../src/osdk/projection.ts";
import { applyProjection } from "../src/osdk/sync.ts";
import { dispatch, initialState, kw } from "../src/rules.ts";
import { companyId } from "../src/storage/company-id.ts";

const TB = "科目,区分,金額\n現金,資産,\"1,500,000\"\n売掛金,資産,500000\n買掛金,負債,300000\n資本金,純資産,1000000\n売上高,収益,2000000\n仕入高,費用,1300000\n";
const TB_BAD = TB.replace("500000\n買掛金", "400000\n買掛金");
const TODAY = "2026-12-17";
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

function step(state: string, event: Parameters<typeof dispatch>[1]): string {
  const res = dispatch(state, { on: TODAY, at: `${TODAY}T10:00:00`, ...event });
  assert.equal(res.error, null, `${event.type}: ${res.error}`);
  return res.state;
}
function withRingi(): string {
  let s = initialState(); // actor: ito (drafter; post-only member)
  s = step(s, { type: "ringi/create", ringi: { "ringi/id": "r1", "ringi/title": "PC 購入", "ringi/amount": 100000, "ringi/category": kw("ordinary") } });
  return s;
}

function fakeYataverse() {
  const packs = new Map<string, Uint8Array>();
  const wire: Uint8Array[] = []; const consents: string[] = [];
  const broker: Broker = {
    async invoke(selector, { input, init }) {
      assert.deepEqual([selector.capability, selector.service], [PACK_CAPABILITY, PACK_SERVICE]);
      consents.push(selector.operation);
      const url = new URL(input); assert.equal(url.origin, YATAVERSE_ORIGIN);
      const id = /^\/awai-drive\/v1\/packs\/([a-f0-9]{64})$/.exec(url.pathname)![1]!;
      if (init.method === "PUT") { const body = init.body as Uint8Array; wire.push(body); assert.equal(sha(body), id); parseCarV1Single(body); packs.set(id, body); return new Response(JSON.stringify({ sha256: id, bytes: body.length })); }
      const bytes = packs.get(id);
      return bytes ? new Response(new Uint8Array(bytes) as BodyInit) : new Response("{}", { status: 404 });
    },
  };
  return { broker, wire, consents };
}

test("missing ledger writes nothing; unbalanced trial balance is blocked; balanced one is ready", async () => {
  let s = initialState();
  assert.deepEqual((await projectState(s, TODAY)).ledger, { status: "empty", reason: "no-trial-balance" });
  const bad = step(s, { type: "books/import", csv: TB_BAD });
  assert.deepEqual((await projectState(bad, TODAY)).ledger, { status: "blocked", reason: "unbalanced-trial-balance" });
  s = step(s, { type: "books/import", csv: TB });
  const p = await projectState(s, TODAY);
  assert.equal(p.ledger.status, "ready");
  if (p.ledger.status === "ready") {
    assert.equal(p.ledger.write.fields.assetsMinor, 2_000_000);
    assert.match(String(p.ledger.write.fields.trialBalanceSha256), /^[0-9a-f]{64}$/);
  }
});

test("projection writes through the existing OSDK actions, keeps the card tier, and is idempotent", async () => {
  const device = await createDevice({ companyId: companyId("fixture-kk"), keyBytes: crypto.getRandomValues(new Uint8Array(32)) });
  const s = step(withRingi(), { type: "books/import", csv: TB });
  const p = await projectState(s, TODAY);

  // without the card the ledger snapshot is not written
  const first = await applyProjection(device.client, p);
  assert.ok(first.applied.includes("ringi/r1"));
  assert.ok(first.skipped.some((x) => x.pk.startsWith("ledger/") && x.reason === "KAISHA_CONFIRMATION_CARD_REQUIRED"));
  assert.equal((await device.client($Objects.CompanyLedgerSnapshot).fetchPage()).data.length, 0);

  const second = await applyProjection(device.client, p, { ledgerCardConfirmed: true });
  assert.equal(second.applied.length, 1);
  const snap = (await device.client($Objects.CompanyLedgerSnapshot).fetchPage()).data[0]!;
  assert.equal(snap.liabilitiesMinor, 300_000);
  assert.equal(device.host.getNetworkAttemptCount(), 0);

  const again = await applyProjection(device.client, p, { ledgerCardConfirmed: true });
  assert.deepEqual(again.applied, []);
  assert.ok(again.skipped.every((x) => x.reason === "already-recorded"));
  // the unreviewed disclosure is carried on every decision
  const decisions = (await device.client($Objects.CorporateDecision).fetchPage()).data;
  assert.ok(decisions.length >= 2 && decisions.every((d) => d.reviewStatus === "unreviewed"));
});

test("agent-made and self-approved ringi decisions are refused by the semantic policy", async () => {
  const device = await createDevice({ companyId: companyId("fixture-kk"), keyBytes: crypto.getRandomValues(new Uint8Array(32)) });
  const s = withRingi();
  const p = await projectState(s, TODAY);
  const agent = { ...p, decisions: p.decisions, approvals: [
    { nounVerb: "kaisha.ringi.approve" as const, objectType: "RingiApproval", pk: "ringi/r1#1", actorKind: "agent" as const,
      fields: { approvalId: "ringi/r1#1", decisionId: "ringi/r1", proposerId: "ito", approverId: "yamada", actorKind: "agent", approvalDecision: "approve", confirmationCardId: "c1", decidedAt: "2026-12-17T00:00:00.000Z" } },
    { nounVerb: "kaisha.ringi.approve" as const, objectType: "RingiApproval", pk: "ringi/r1#2", actorKind: "human" as const,
      fields: { approvalId: "ringi/r1#2", decisionId: "ringi/r1", proposerId: "ito", approverId: "ito", actorKind: "human", approvalDecision: "approve", confirmationCardId: "c2", decidedAt: "2026-12-17T00:00:00.000Z" } },
  ] };
  const r = await applyProjection(device.client, agent);
  assert.deepEqual(r.skipped.filter((x) => x.pk.startsWith("ringi/r1#")).map((x) => x.reason).sort(), ["KAISHA_RINGI_HUMAN_ONLY", "PROPOSER_SELF_APPROVAL_FORBIDDEN"]);
  assert.equal((await device.client($Objects.RingiApproval).fetchPage()).data.length, 0);
});

test("pin: ciphertext only on the wire, per-operation consent through the broker, companyId isolation, no broker = refused", async () => {
  const key = crypto.getRandomValues(new Uint8Array(32));
  const y = fakeYataverse();
  const device = await createDevice({ companyId: companyId("fixture-kk"), keyBytes: key, broker: y.broker });
  const s = step(withRingi(), { type: "books/import", csv: TB });
  await applyProjection(device.client, await projectState(s, TODAY), { ledgerCardConfirmed: true });
  const pinned = await device.pin();
  assert.deepEqual(y.consents, ["upload", "download"]);
  const sent = Buffer.concat(y.wire).toString("latin1");
  for (const plain of ["PC 購入", "ringi/r1", "CompanyLedgerSnapshot", "fixture-kk", "itonami-kaisha", "架空商事"]) assert.ok(!sent.includes(plain), `plaintext ${plain} in the pack`);

  const same = await createDevice({ companyId: companyId("fixture-kk"), keyBytes: key, broker: y.broker });
  await same.restore(pinned.packId);
  assert.equal((await same.client($Objects.CompanyLedgerSnapshot).fetchPage()).data.length, 1);

  const other = await createDevice({ companyId: companyId("other-co"), keyBytes: key, broker: y.broker });
  await assert.rejects(other.restore(pinned.packId), (e: any) => ["SCOPE_MISMATCH", "AEAD_AUTH_FAILED"].includes(e.code));
  const wrongKey = await createDevice({ companyId: companyId("fixture-kk"), keyBytes: crypto.getRandomValues(new Uint8Array(32)), broker: y.broker });
  await assert.rejects(wrongKey.restore(pinned.packId), (e: any) => e.code === "AEAD_AUTH_FAILED");

  const offline = await createDevice({ companyId: companyId("fixture-kk"), keyBytes: key });
  await assert.rejects(offline.pin(), (e: any) => e.code === "KAISHA_STORE_UNAVAILABLE");
});
