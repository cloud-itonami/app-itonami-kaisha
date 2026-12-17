import assert from "node:assert/strict";
import test from "node:test";
import { REQUESTED_CAPABILITIES, buildDescriptor, runtimeDescriptor } from "../../scripts/descriptor.mts";
import { brokerPackTransport, createKaishaBroker, type BrokerRuntime } from "../src/broker.ts";

const doc = { body: {} } as unknown as Document;

test("the descriptor declares exactly the two owner-approved pack routes and nothing else", () => {
  const d = buildDescriptor();
  assert.deepEqual(REQUESTED_CAPABILITIES, ["yataverse.store"]);
  assert.deepEqual(d.operations.map((o) => [o.capability, o.service, o.operation, o.consent, o.endpoint.origin, o.endpoint.routes.map((r) => `${r.method} ${r["path-prefix"]}`)]), [
    ["yataverse.store", "awai.fs", "upload", "each-operation", "https://yataverse.com", ["PUT /awai-drive/v1/packs/"]],
    ["yataverse.store", "awai.fs", "download", "each-operation", "https://yataverse.com", ["GET /awai-drive/v1/packs/"]],
  ]);
  assert.equal(d.operations.every((o) => o.disclosure.recipient === "AWAI Network LLC" && o.disclosure.country === "US"), true);
  assert.equal(d["local-state"].schema, "itonami.kaisha.yataverse-sql.v1");
});

test("the broker is built by the app from its descriptor and the runtime's own factories", () => {
  const seen: { consent?: unknown; options?: any } = {};
  const runtime: BrokerRuntime = {
    createClientConsentHost: (o) => { seen.consent = o; return { consent: true }; },
    createClientOperationBroker: (o) => { seen.options = o; return { invoke: async () => new Response("{}") }; },
  };
  const broker = createKaishaBroker(runtime, { document: doc });
  assert.ok(broker && typeof broker.invoke === "function");
  assert.equal((seen.consent as { document: Document }).document, doc, "the consent host is built on the trusted document");
  assert.deepEqual(seen.options.requestedCapabilities, ["yataverse.store"]);
  assert.deepEqual(seen.options.hostSupportedOperations, [["yataverse.store", "awai.fs", "upload"], ["yataverse.store", "awai.fs", "download"]]);
  assert.deepEqual(seen.options.approvedOperations, seen.options.runtime.operations);
  assert.deepEqual(seen.options.consentHost, { consent: true });
  assert.ok(!("confirmOperation" in seen.options) && !("serviceAdapters" in seen.options), "no caller-supplied approval or HTTP adapter");
});

test("no trusted document, or a runtime that refuses the descriptor, means no broker (fail closed)", () => {
  const ok: BrokerRuntime = { createClientConsentHost: () => ({}), createClientOperationBroker: () => ({ invoke: async () => new Response() }) };
  assert.equal(createKaishaBroker(ok, { document: null }), null);
  assert.equal(createKaishaBroker(ok, { document: { body: null } as unknown as Document }), null);
  const refusing: BrokerRuntime = { createClientConsentHost: () => ({}), createClientOperationBroker: () => { throw new TypeError("invalid client runtime descriptor"); } };
  assert.equal(createKaishaBroker(refusing, { document: doc }), null);
  const noConsent: BrokerRuntime = { createClientConsentHost: () => { throw new TypeError("consent requires the trusted host document"); }, createClientOperationBroker: ok.createClientOperationBroker };
  assert.equal(createKaishaBroker(noConsent, { document: doc }), null);
  assert.equal(brokerPackTransport(null), null);
});

test("the canonical runtime itself accepts the descriptor and makes both operations eligible", async () => {
  // @ts-ignore the vendored runtime is plain JavaScript without declarations
  const rt: any = await import("../node_modules/@itonami/series-app/vendor/kotoba-client-runtime.js");
  const full = buildDescriptor();
  // the pinned runtime refuses an operation that carries a `disclosure`, so the broker gets the runtime form
  assert.ok(rt.clientRuntimeProblems(full, REQUESTED_CAPABILITIES, "https://app.invalid").some((p: any) => p.error === "invalid-operation"));
  const d = runtimeDescriptor();
  assert.deepEqual(rt.clientRuntimeProblems(d, REQUESTED_CAPABILITIES, "https://app.invalid"), []);
  const supported = d.operations.map((o) => [o.capability, o.service, o.operation]);
  assert.equal(rt.effectiveClientOperations(d, { requestedCapabilities: REQUESTED_CAPABILITIES, approvedOperations: d.operations, hostSupportedOperations: supported }).length, 2);
  // an operation the descriptor does not declare is not eligible, whatever the caller approves
  assert.equal(rt.effectiveClientOperations({ ...d, operations: [] }, { requestedCapabilities: REQUESTED_CAPABILITIES, approvedOperations: d.operations, hostSupportedOperations: supported }).length, 0);
  assert.ok(rt.clientRuntimeProblems(d, [], "https://app.invalid").some((p: any) => p.error === "capability-not-requested"));
});
