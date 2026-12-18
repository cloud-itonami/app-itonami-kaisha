/**
 * Kaisha spec ⇔ implementation conformance.
 *
 * Spec: the OSDK ontology (../ontology.json) and the operation catalog and
 * validator (../semantic-view.mts). Implementation: src/kaisha/*.cljc, run
 * unchanged by extract.cljs. AGENTS.md keeps domain rules in the .cljc; where
 * the OSDK validator restates one, this gate runs both on the same inputs so
 * the restatement cannot drift.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import {
  KAISHA_COMPANY_FORMS,
  KAISHA_SEMANTIC_OPERATIONS,
  RINGI_DECISIONS,
  trialBalanceBalanced,
  validateKaishaOperation,
  type TrialBalanceTotals,
} from "../semantic-view.mts";

const dir = import.meta.dirname;
type Query = [string, unknown?];

function implementation(queries: Query[]): unknown[] {
  const nbb = join(dir, "..", "node_modules", ".bin", "nbb");
  return JSON.parse(execFileSync(nbb, ["extract.cljs", JSON.stringify({ queries })], { cwd: dir, encoding: "utf8" }));
}

const RINGI_CASES = [
  { drafter: "alice", by: "alice", decision: "approve" },
  { drafter: "alice", by: "bob", decision: "approve" },
  { drafter: "alice", by: "bob", decision: "reject" },
  { drafter: "alice", by: "bob", decision: "approved" },
  { drafter: "alice", by: "bob", decision: "rejected" },
  { drafter: "alice", by: "alice", decision: "reject" },
];

const TOTALS: TrialBalanceTotals[] = [];
for (const assets of [0, 950, 1000, -100])
  for (const [l, e, r, x] of [
    [400, 500, 300, 250],
    [0, 0, 0, 0],
    [1000, 0, 0, 0],
    [0, 1100, 0, 100],
    [-50, 0, 0, 50],
  ])
    TOTALS.push({ assetsMinor: assets, liabilitiesMinor: l, equityMinor: e, revenueMinor: r, expensesMinor: x });

const rowsOf = (t: TrialBalanceTotals) => [
  { category: "asset", amount: t.assetsMinor },
  { category: "liability", amount: t.liabilitiesMinor },
  { category: "equity", amount: t.equityMinor },
  { category: "revenue", amount: t.revenueMinor },
  { category: "expense", amount: t.expensesMinor },
];

const mapped = KAISHA_SEMANTIC_OPERATIONS.filter((op) => op.implementationOp);
const queries: Query[] = [
  ["supported-forms"],
  ...mapped.map((op) => ["human-only", op.implementationOp] as Query),
  ...RINGI_CASES.map((c) => ["ringi-decide", c] as Query),
  ...TOTALS.map((t) => ["balanced", rowsOf(t)] as Query),
];
const results = implementation(queries);
let at = 0;
const take = (n: number) => results.slice(at, (at += n));
const [forms] = take(1) as [string[]];
const humanOnly = take(mapped.length) as boolean[];
const ringi = take(RINGI_CASES.length) as string[];
const balanced = take(TOTALS.length) as boolean[];

test("company forms are kaisha.company/supported-forms, in the catalog and the ontology", async () => {
  assert.deepEqual([...KAISHA_COMPANY_FORMS], forms);
  const ir = JSON.parse(await readFile(join(dir, "..", "ontology.json"), "utf8"));
  const action = Object.values(ir.ontology.actionTypes as Record<string, any>).find(
    (a) => a.actionType.metadata.apiName === "record-corporate-decision",
  ).actionType;
  const allowed = action.actionTypeLogic.validation.parameterValidations.companyType.defaultValidation.validation.allowedValues.oneOf.oneOf.labelledValues.map(
    (l: any) => l.value.string,
  );
  assert.deepEqual(allowed, forms);
});

test("humanOnly equals kaisha.approval/human-only? for every operation that is a kaisha op", () => {
  mapped.forEach((op, i) => assert.equal(op.humanOnly, humanOnly[i], `${op.nounVerb} → ${op.implementationOp}`));
});

test("the ringi validator accepts exactly what kaisha.ringi/decide accepts", () => {
  RINGI_CASES.forEach((c, i) => {
    let tsOutcome = "ok";
    try {
      validateKaishaOperation({
        nounVerb: "kaisha.ringi.approve",
        actorKind: "human",
        cardConfirmed: true,
        fields: { proposerId: c.drafter, approverId: c.by, confirmationCardId: "card-1", approvalDecision: c.decision },
      });
    } catch (err) {
      tsOutcome = (err as Error).message;
    }
    const impl = ringi[i];
    assert.equal(tsOutcome === "ok", impl === "ok", `${JSON.stringify(c)}: spec ${tsOutcome}, implementation ${impl}`);
    if (impl === "self-approval") assert.equal(tsOutcome, "PROPOSER_SELF_APPROVAL_FORBIDDEN");
  });
  assert.deepEqual([...RINGI_DECISIONS], ["approve", "reject"]);
});

test("trialBalanceBalanced equals kaisha.books/summarize :balanced?", () => {
  TOTALS.forEach((t, i) => assert.equal(trialBalanceBalanced(t), balanced[i], JSON.stringify(t)));
});

test("coverage report", () => {
  console.log(`# conformance: ${queries.length} implementation queries compared (forms, human-only, ringi/decide, books/summarize)`);
});
