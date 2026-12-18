import assert from "node:assert/strict";
import test from "node:test";
import { edn, kw } from "../src/edn.ts";
import { dispatch, initialState, missingKeys, parseState, query, stateJson, translate, hasMessage } from "../src/rules.ts";
import { localKeys, local } from "../src/ui/messages.ts";

const TODAY = "2026-12-17";
const step = (s: string, ev: Parameters<typeof dispatch>[1]) => dispatch(s, { on: TODAY, at: `${TODAY}T10:00:00`, ...ev });

test("EDN writer: keywords, sets, strings and refusal of non-finite numbers", () => {
  assert.equal(edn({ type: kw("ringi/create"), n: 3, s: 'a "b"\n', set: new Set(["x"]), v: [1, null], b: true }), '{:type :ringi/create :n 3 :s "a \\"b\\"\\n" :set #{"x"} :v [1 nil] :b true}');
  assert.throws(() => edn(Number.NaN), /NON_FINITE/);
  assert.throws(() => kw("bad key"), /INVALID_KEYWORD/);
});

test("the bridge is the rules: state round trip, v2 validation, unknown query is refused", () => {
  const s = initialState();
  assert.equal(parseState(s), s);
  assert.equal(parseState("{:schema \"nope\"}"), null);
  assert.equal(parseState("not edn ((("), null);
  assert.throws(() => query("nope", s), /KAISHA_UNKNOWN_QUERY/);
  assert.equal(stateJson(s).company["company/form"], "kk");
});

test("approval tiers live in the rules: self-approval, human-only, unknown ops and balanced trial balance", () => {
  let s = initialState();
  let r = step(s, { type: "ringi/create", ringi: { "ringi/id": "r1", "ringi/title": "t", "ringi/amount": 100000, "ringi/category": kw("ordinary") } });
  assert.equal(r.error, null); s = r.state;
  r = step(s, { type: "ringi/submit", id: "r1" }); s = r.state;
  // the drafter cannot approve their own ringi: refused in the preview and in dispatch
  const prev = query("approval-preview", s, kw("ringi.decide"), { type: kw("ringi/decide"), id: "r1", decision: kw("approve") }, kw("en"));
  assert.equal(prev["allowed?"], false);
  assert.equal(step(s, { type: "ringi/decide", id: "r1", decision: kw("approve") }).error !== null, true);
  // an unknown operation is refused, state unchanged
  const bad = step(s, { type: "ringi/nope" } as never);
  assert.equal(bad.error, "unknown-event"); assert.equal(bad.state, s);
  // unbalanced trial balance never reaches the books
  const unbalanced = step(s, { type: "books/import", csv: "科目,区分,金額\n現金,資産,100\n資本金,純資産,1\n" });
  assert.equal(unbalanced.error, null, "import accepts rows; balance is checked by summarize");
  assert.equal(query("books", unbalanced.state, TODAY).summary["balanced?"], false);
  assert.equal(query("screen-status", unbalanced.state, kw("kaisha.books")).status, "blocked");
});

test("ja and en messages: rules strings are complete in both languages, local strings have the same keys", () => {
  const m = missingKeys();
  assert.deepEqual([m["ja-only"], m["en-only"]], [[], []]);
  assert.equal(translate("ja", "home/heading"), "これからの期限");
  assert.equal(hasMessage("en", "home/heading"), true);
  assert.equal(translate("en", "no/such-key"), ":no/such-key");
  assert.equal(local("ja", "pin/done", { id: "abc" }), "送りました。まとまりの識別子: abc");
  const ja = localKeys("ja"), en = localKeys("en");
  assert.deepEqual(ja.filter((k) => !en.includes(k)).concat(en.filter((k) => !ja.includes(k))), []);
});

test("unreviewed legal pack disclosure is a projection of the rules, not a TypeScript constant", () => {
  const h = query("home", initialState(), TODAY);
  assert.equal(h["reviewed?"], false);
  assert.equal(query("settings", initialState()).law["reviewed?"], false);
});
