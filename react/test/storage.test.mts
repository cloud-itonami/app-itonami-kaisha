import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import type { Broker } from "@itonami/series-app/osdk-host";
import { brokerPackTransport } from "../src/broker.ts";
import { companyId } from "../src/storage/company-id.ts";
import { MemoryKeyCustody } from "../src/storage/custody.ts";
import { MemoryMedium } from "../src/storage/medium.ts";
import { ANCHOR_PREFIX, CACHE_PREFIX, CHUNK_BYTES, POINTER_PREFIX, YataverseSqlStore, stateToEntities } from "../src/storage/yataverse-sql-store.ts";
import { initialState, stateJson } from "../src/rules.ts";

// Synthetic fixture only: the sample company is fictional (kaisha.app/sample).
const idOf = (edn: string): string | null => stateJson(edn).company["company/id"] ?? null;
const FIXTURE = initialState();
const A = companyId("fixture-kk");
const code = (p: Promise<unknown>) => p.then(() => "ok", (e) => e.code ?? e.message);
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

/** A local stand-in for yataverse.com's Drive pack route (worker/src/drive-packs.mts): PUT checks the id and
 * the CAR content type and answers {sha256, bytes}; GET returns the same bytes. It records every call. */
class PackServer {
  packs = new Map<string, Uint8Array>();
  calls: { selector: string; method: string; id: string; contentType: string | null; bytes: Uint8Array | null }[] = [];
  mode: "ok" | "deny" | "down" | "no-broker-op" = "ok";
  readonly broker: Broker = {
    invoke: async (selector, { input, init }) => {
      const name = `${selector.capability}/${selector.service}/${selector.operation}`;
      if (this.mode === "deny") throw new Error("client operation was not approved");
      if (this.mode === "no-broker-op") throw new Error("client operation is not eligible and supported");
      const url = new URL(String(input));
      assert.equal(url.origin, "https://yataverse.com");
      assert.ok(url.pathname.startsWith("/awai-drive/v1/packs/"));
      const id = url.pathname.split("/").pop()!;
      const method = String(init?.method ?? "GET");
      const headers = new Headers(init?.headers);
      const body = init?.body ? new Uint8Array(init.body as Uint8Array) : null;
      this.calls.push({ selector: name, method, id, contentType: headers.get("content-type"), bytes: body });
      if (this.mode === "down") return new Response("{}", { status: 503 });
      if (method === "PUT") {
        if (sha(body!) !== id) return new Response("{}", { status: 400 });
        this.packs.set(id, body!);
        return new Response(JSON.stringify({ sha256: id, bytes: body!.length }));
      }
      const pack = this.packs.get(id);
      return pack ? new Response(pack as BodyInit) : new Response("{}", { status: 404 });
    },
  };
  get wire(): string { return this.calls.flatMap((c) => (c.bytes ? [Buffer.from(c.bytes).toString("latin1")] : [])).join(""); }
}

const mk = (o: { server?: PackServer; medium?: MemoryMedium; custody?: MemoryKeyCustody; id?: ReturnType<typeof companyId>; noBroker?: boolean } = {}) => {
  const server = o.server ?? new PackServer();
  const medium = o.medium ?? new MemoryMedium();
  const custody = o.custody ?? new MemoryKeyCustody();
  const id = o.id ?? A;
  const open = () => new YataverseSqlStore({ companyId: id, medium, custody, transport: o.noBroker ? null : brokerPackTransport(server.broker), companyIdOf: idOf });
  return { server, medium, custody, id, open, store: open() };
};
const PLAIN = ["架空商事", "yamada", "7123456789012", ":company/name", ":meeting/", "CorporateDecision"];

test("the state is bigger than one row, so the SQL path really reads several chunks", async () => {
  const rows = await stateToEntities("fixture-kk", 1, FIXTURE);
  assert.ok(rows.length > 1, `${rows.length} chunk(s) of ${CHUNK_BYTES} bytes`);
  assert.ok(rows.every((r) => r.entityKey === "fixture-kk" && r.entityClass === ":kaisha/StateChunk" && r.txEpoch === 1n));
});

test("round trip through the encrypted pack boundary: save uploads a sealed CAR, a fresh device downloads it and reads it with SQL", async () => {
  const t = mk();
  assert.deepEqual(await t.store.load(), { kind: "empty" });
  assert.equal(await t.store.save(FIXTURE), 1);
  assert.deepEqual(t.server.calls.map((c) => c.selector), ["yataverse.store/awai.fs/upload", "yataverse.store/awai.fs/download"], "upload, then the independent read-back");
  assert.equal(t.server.calls[0]!.contentType, "application/vnd.ipld.car");
  // a new device session: the local ciphertext copy is gone, so the pack must come back through the broker
  t.medium.data.delete(CACHE_PREFIX + A);
  t.server.calls.length = 0;
  const loaded = await t.open().load();
  assert.equal(loaded.kind, "ok");
  assert.equal((loaded as { stateEdn: string }).stateEdn, FIXTURE);
  assert.deepEqual(t.server.calls.map((c) => c.selector), ["yataverse.store/awai.fs/download"]);
  // with the ciphertext copy present, no download is needed
  t.server.calls.length = 0;
  await mk({ ...t, noBroker: true }).store.load();
  assert.equal(t.server.calls.length, 0);
});

test("only ciphertext leaves the device and rests on it", async () => {
  const t = mk();
  await t.store.load(); await t.store.save(FIXTURE);
  const everything = `${[...t.medium.data.values()].join("\n")}\n${t.server.wire}\n${[...t.server.packs.values()].map((p) => Buffer.from(p).toString("latin1")).join("")}`;
  for (const secret of PLAIN) assert.ok(!everything.includes(secret), `plaintext ${secret} found`);
  assert.ok(![...t.medium.data.keys()].some((k) => k.includes("state.v")), "no plaintext slot is written");
  assert.deepEqual([...t.medium.data.keys()].sort(), [ANCHOR_PREFIX + A, CACHE_PREFIX + A, POINTER_PREFIX + A].sort());
  const ptr = JSON.parse(t.medium.data.get(POINTER_PREFIX + A)!);
  assert.deepEqual(Object.keys(ptr).sort(), ["packId", "rev", "v"]);
});

test("every save is a new pack with fresh nonces; the old pack is not reused", async () => {
  const t = mk();
  await t.store.load(); await t.store.save(FIXTURE); await t.store.save(FIXTURE);
  assert.equal(t.server.packs.size, 2);
  assert.equal(JSON.parse(t.medium.data.get(POINTER_PREFIX + A)!).rev, 2);
});

test("a wrong key or a wrong company is rejected", async () => {
  const t = mk();
  await t.store.load(); await t.store.save(FIXTURE);
  // another device key: the AEAD refuses (no state is returned)
  assert.equal(await code(mk({ server: t.server, medium: t.medium }).store.load()), "KAISHA_STORE_AUTH_FAILED");
  // another company on the same device: nothing of A is visible to B
  const B = companyId("other-co");
  assert.deepEqual(await mk({ ...t, id: B }).store.load(), { kind: "empty" });
  // B's slots pointed at A's pack: B's key (HKDF binds the company) cannot open it
  const b = mk({ ...t, id: B });
  b.medium.data.set(POINTER_PREFIX + B, t.medium.data.get(POINTER_PREFIX + A)!);
  b.medium.data.set(CACHE_PREFIX + B, t.medium.data.get(CACHE_PREFIX + A)!);
  assert.equal(await code(b.open().load()), "KAISHA_STORE_AUTH_FAILED");
  // A's state cannot be saved under B
  const wrong = mk({ ...t, id: companyId("third-co") });
  await wrong.store.load();
  assert.equal(await code(wrong.store.save(FIXTURE)), "KAISHA_STORE_COMPANY_MISMATCH");
});

test("a tampered pack is rejected: server bytes, cached bytes, and a re-pointed pack", async () => {
  const t = mk();
  await t.store.load(); await t.store.save(FIXTURE);
  const ptr = JSON.parse(t.medium.data.get(POINTER_PREFIX + A)!);
  const good = t.server.packs.get(ptr.packId)!;
  const flipped = new Uint8Array(good); flipped[Math.floor(flipped.length * 0.6)]! ^= 1;
  // 1. the server returns other bytes for the id: the digest check refuses
  t.medium.data.delete(CACHE_PREFIX + A);
  t.server.packs.set(ptr.packId, flipped);
  assert.equal(await code(t.open().load()), "KAISHA_STORE_REMOTE_FAILED");
  // 2. a damaged local copy is ignored and the pack is fetched again
  t.server.packs.set(ptr.packId, good);
  t.medium.data.set(CACHE_PREFIX + A, Buffer.from(flipped).toString("base64"));
  assert.equal(await code(t.open().load()), "ok");
  // 3. the attacker also re-points the pointer at the altered bytes: the per-page AEAD / CIDs refuse
  const newId = sha(flipped);
  t.server.packs.set(newId, flipped);
  t.medium.data.set(POINTER_PREFIX + A, JSON.stringify({ ...ptr, packId: newId }));
  t.medium.data.delete(CACHE_PREFIX + A);
  assert.equal(await code(t.open().load()), "KAISHA_STORE_AUTH_FAILED");
  for (const bad of ["{", JSON.stringify({ ...ptr, extra: 1 }), JSON.stringify({ ...ptr, packId: "zz" })]) {
    t.medium.data.set(POINTER_PREFIX + A, bad);
    assert.equal(await code(t.open().load()), "KAISHA_STORE_MALFORMED");
  }
});

test("an older revision is rejected (rollback), even when the pack itself is genuine", async () => {
  const t = mk();
  await t.store.load(); await t.store.save(FIXTURE);
  const ptr1 = t.medium.data.get(POINTER_PREFIX + A)!;
  await t.store.save(FIXTURE);
  // replay the revision-1 pointer
  t.medium.data.set(POINTER_PREFIX + A, ptr1);
  assert.equal(await code(t.open().load()), "KAISHA_STORE_ROLLBACK");
  // forge a revision-2 pointer that names the genuine revision-1 pack
  const id1 = JSON.parse(ptr1).packId;
  t.medium.data.set(POINTER_PREFIX + A, JSON.stringify({ v: 1, rev: 2, packId: id1 }));
  t.medium.data.delete(CACHE_PREFIX + A);
  assert.equal(await code(t.open().load()), "KAISHA_STORE_ROLLBACK");
  assert.equal(t.medium.data.get(ANCHOR_PREFIX + A), "2");
});

test("no plaintext fallback: no broker, denied consent, a down remote and unavailable custody write nothing", async () => {
  const t = mk();
  await t.store.load(); await t.store.save(FIXTURE);
  const before = new Map(t.medium.data);
  const packs = t.server.packs.size;
  for (const [mode, expected] of [["deny", "KAISHA_STORE_CONSENT_DENIED"], ["no-broker-op", "KAISHA_STORE_BROKER_UNAVAILABLE"], ["down", "KAISHA_STORE_REMOTE_FAILED"]] as const) {
    t.server.mode = mode;
    assert.equal(await code(t.store.save(FIXTURE)), expected, mode);
    assert.equal(t.store.revision, 1, "the revision did not advance");
    assert.deepEqual([...t.medium.data], [...before], `${mode}: the medium is unchanged`);
  }
  t.server.mode = "ok";
  assert.equal(t.server.packs.size, packs);
  // no broker at all
  assert.equal(await code(mk({ ...t, noBroker: true }).store.save(FIXTURE)), "KAISHA_STORE_CONFLICT", "load first");
  const nb = mk({ ...t, noBroker: true }).store;
  await nb.load(); // the ciphertext copy opens locally
  assert.equal(await code(nb.save(FIXTURE)), "KAISHA_STORE_BROKER_UNAVAILABLE");
  t.medium.data.delete(CACHE_PREFIX + A);
  assert.equal(await code(mk({ ...t, noBroker: true }).store.load()), "KAISHA_STORE_BROKER_UNAVAILABLE", "no copy, no broker: nothing is read from anywhere");
  // custody
  for (const [status, expected] of [["denied", "KAISHA_STORE_DENIED"], ["unavailable", "KAISHA_STORE_UNAVAILABLE"]] as const) {
    t.custody.current = status;
    assert.equal(await code(t.open().load()), expected);
    assert.equal(await code(t.store.save(FIXTURE)), expected);
  }
  const fresh = mk({ custody: new MemoryKeyCustody("denied") });
  assert.equal(await code(fresh.store.load()), "KAISHA_STORE_DENIED", "denied even when nothing is stored yet");
  assert.equal(fresh.medium.data.size, 0);
  assert.equal(fresh.server.calls.length, 0);
});

test("concurrent writers conflict; save before load and invalid company ids are refused", async () => {
  const t = mk();
  await t.store.load(); await t.store.save(FIXTURE);
  const w1 = t.open(), w2 = t.open();
  await w1.load(); await w2.load();
  await w1.save(FIXTURE);
  assert.equal(await code(w2.save(FIXTURE)), "KAISHA_STORE_CONFLICT");
  assert.equal(await code(mk().store.save(FIXTURE)), "KAISHA_STORE_CONFLICT");
  for (const bad of ["", "A", "x", "UPPER", "a/b", "a b", "-a", "a".repeat(64)]) assert.throws(() => companyId(bad), (e: any) => e.code === "KAISHA_STORE_INVALID_COMPANY_ID");
});
