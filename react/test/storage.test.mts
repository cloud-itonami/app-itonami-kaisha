import assert from "node:assert/strict";
import test from "node:test";
import { companyId } from "../src/storage/company-id.ts";
import { MemoryKeyCustody } from "../src/storage/custody.ts";
import { ANCHOR_PREFIX, MemoryMedium, SealedStateStore, SLOT_PREFIX } from "../src/storage/sealed-store.ts";
import { initialState, stateJson } from "../src/rules.ts";

// Synthetic fixture only: the sample company is fictional (kaisha.app/sample).
const idOf = (edn: string): string | null => stateJson(edn).company["company/id"] ?? null;
const FIXTURE = initialState();
const A = companyId("fixture-kk");
const mk = (medium = new MemoryMedium(), custody = new MemoryKeyCustody(), id = A) =>
  ({ medium, custody, store: new SealedStateStore({ companyId: id, medium, custody, companyIdOf: idOf }) });
const code = (p: Promise<unknown>) => p.then(() => "ok", (e) => e.code ?? e.message);

test("round trip: save then load returns the same state; the medium holds ciphertext only", async () => {
  const { medium, custody, store } = mk();
  assert.deepEqual(await store.load(), { kind: "empty" });
  assert.equal(await store.save(FIXTURE), 1);
  const other = mk(medium, undefined);
  // another custody instance has another key, so only the original store (same key) can read it
  assert.equal(await code(other.store.load()), "KAISHA_STORE_AUTH_FAILED");
  const again = new SealedStateStore({ companyId: A, medium, custody: (store as any).o.custody, companyIdOf: idOf });
  const loaded = await again.load();
  assert.equal(loaded.kind, "ok");
  assert.equal((loaded as any).stateEdn, FIXTURE);
  const everything = [...medium.data.values()].join("\n");
  for (const secret of ["架空商事", "fixture-kk", "yamada", "7123456789012", ":company/name"].filter((s) => s !== "fixture-kk")) {
    assert.ok(!everything.includes(secret), `plaintext ${secret} in the medium`);
  }
  assert.ok(![...medium.data.keys()].some((k) => k.includes("state.v2")), "no legacy plaintext slot is written");
});

test("a fresh nonce is used for every save", async () => {
  const { medium, store } = mk();
  await store.load();
  await store.save(FIXTURE);
  const first = JSON.parse(medium.data.get(SLOT_PREFIX + A)!).nonce;
  await store.save(FIXTURE);
  const second = JSON.parse(medium.data.get(SLOT_PREFIX + A)!);
  assert.notEqual(first, second.nonce);
  assert.equal(second.rev, 2);
});

test("companyId isolation: another company's key, slot and record never open", async () => {
  const custody = new MemoryKeyCustody();
  const medium = new MemoryMedium();
  const a = mk(medium, custody, A);
  await a.store.load(); await a.store.save(FIXTURE);
  const B = companyId("other-co");
  const b = new SealedStateStore({ companyId: B, medium, custody, companyIdOf: idOf });
  assert.deepEqual(await b.load(), { kind: "empty" }, "B sees nothing of A");
  // copy A's record into B's slot: the companyId inside the record refuses it
  medium.data.set(SLOT_PREFIX + B, medium.data.get(SLOT_PREFIX + A)!);
  assert.equal(await code(b.load()), "KAISHA_STORE_COMPANY_MISMATCH");
  // and with the companyId rewritten, the AAD and the key (both carry the companyId) refuse it
  const env = JSON.parse(medium.data.get(SLOT_PREFIX + A)!); env.companyId = B;
  medium.data.set(SLOT_PREFIX + B, JSON.stringify(env));
  assert.equal(await code(b.load()), "KAISHA_STORE_AUTH_FAILED");
  // a state of company A cannot be saved under B
  await b.load().catch(() => undefined);
  const b2 = new SealedStateStore({ companyId: companyId("third-co"), medium, custody, companyIdOf: idOf });
  await b2.load();
  assert.equal(await code(b2.save(FIXTURE)), "KAISHA_STORE_COMPANY_MISMATCH");
});

test("denied and unavailable custody throw and write nothing (no plaintext fallback)", async () => {
  for (const [status, expected] of [["denied", "KAISHA_STORE_DENIED"], ["unavailable", "KAISHA_STORE_UNAVAILABLE"]] as const) {
    const { medium, custody, store } = mk();
    await store.load(); await store.save(FIXTURE);
    const before = new Map(medium.data);
    custody.current = status;
    assert.equal(await code(store.load()), expected);
    assert.equal(await code(store.save(FIXTURE)), expected);
    assert.deepEqual([...medium.data], [...before], "the medium is unchanged");
  }
  const fresh = mk(new MemoryMedium(), new MemoryKeyCustody("denied"));
  assert.equal(await code(fresh.store.load()), "KAISHA_STORE_DENIED", "denied even when nothing is stored yet");
  assert.equal(fresh.medium.data.size, 0);
});

test("tampering is detected: ciphertext, nonce, revision and malformed records", async () => {
  const { medium, custody, store } = mk();
  await store.load(); await store.save(FIXTURE);
  const good = medium.data.get(SLOT_PREFIX + A)!;
  const open = () => new SealedStateStore({ companyId: A, medium, custody, companyIdOf: idOf }).load();
  const flip = (b64: string) => { const raw = Buffer.from(b64, "base64"); raw[raw.length - 1]! ^= 1; return raw.toString("base64"); };
  const env = JSON.parse(good);
  for (const bad of [{ ...env, ct: flip(env.ct) }, { ...env, nonce: flip(env.nonce) }, { ...env, rev: env.rev + 1 }]) {
    medium.data.set(SLOT_PREFIX + A, JSON.stringify(bad));
    assert.equal(await code(open()), "KAISHA_STORE_AUTH_FAILED");
  }
  for (const bad of ["{", JSON.stringify({ ...env, profile: "x" }), JSON.stringify({ ...env, extra: 1 }), JSON.stringify(FIXTURE)]) {
    medium.data.set(SLOT_PREFIX + A, bad);
    assert.equal(await code(open()), "KAISHA_STORE_MALFORMED");
  }
});

test("rollback to an older record and concurrent writers are refused", async () => {
  const { medium, custody, store } = mk();
  await store.load(); await store.save(FIXTURE);
  const rev1 = medium.data.get(SLOT_PREFIX + A)!;
  await store.save(FIXTURE);
  medium.data.set(SLOT_PREFIX + A, rev1); // replay revision 1 after revision 2 was seen
  const reopened = new SealedStateStore({ companyId: A, medium, custody, companyIdOf: idOf });
  assert.equal(await code(reopened.load()), "KAISHA_STORE_ROLLBACK");
  assert.equal(medium.data.get(ANCHOR_PREFIX + A), "2");
  // two writers on the same slot: the second save is a conflict
  const m2 = mk(); await m2.store.load(); await m2.store.save(FIXTURE);
  const w1 = new SealedStateStore({ companyId: A, medium: m2.medium, custody: m2.custody, companyIdOf: idOf });
  const w2 = new SealedStateStore({ companyId: A, medium: m2.medium, custody: m2.custody, companyIdOf: idOf });
  await w1.load(); await w2.load();
  await w1.save(FIXTURE);
  assert.equal(await code(w2.save(FIXTURE)), "KAISHA_STORE_CONFLICT");
});

test("save before load and invalid companyIds are refused", async () => {
  const { store } = mk();
  assert.equal(await code(store.save(FIXTURE)), "KAISHA_STORE_CONFLICT");
  for (const bad of ["", "A", "x", "UPPER", "a/b", "a b", "-a", "a".repeat(64)]) assert.throws(() => companyId(bad), (e: any) => e.code === "KAISHA_STORE_INVALID_COMPANY_ID");
});
