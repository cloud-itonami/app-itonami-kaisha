// The Kotoba client-runtime broker, built by the app from its own descriptor (AWAI-4507).
//
// There is no global handle: the canonical runtime (vendor/kotoba-client-runtime.js of itonami-lib,
// pinned by commit SHA) exports `createClientConsentHost` and `createClientOperationBroker`, and the
// app constructs the broker itself. The broker answers only the operations the descriptor declares, and
// asks the person once per operation through the runtime's own consent dialog; the app has no approval UI
// and no fetch of its own. `main.tsx` passes the real runtime; tests pass a stand-in.
//
// Host integration point: the page must load kotoba-client-consent.css (dist/) and allow the descriptor's
// origin in connect-src (web/index.html, src-tauri/tauri.conf.json). Nothing else is needed from the host.
import { createPackClient, type Broker } from "@itonami/series-app/osdk-host";
import { REQUESTED_CAPABILITIES, buildDescriptor, runtimeDescriptor } from "../../scripts/descriptor.mts";
import type { PackTransport } from "./storage/yataverse-sql-store.ts";

export interface BrokerRuntime {
  createClientConsentHost(options?: { document?: Document }): unknown;
  createClientOperationBroker(options: {
    runtime: unknown;
    requestedCapabilities: readonly string[];
    approvedOperations: readonly unknown[];
    hostSupportedOperations: readonly (readonly [string, string, string])[];
    consentHost: unknown;
  }): Broker;
}

export interface BrokerEnv {
  document?: Document | null;
  descriptor?: ReturnType<typeof runtimeDescriptor>;
}

/**
 * Build the broker, or null when this page cannot host one (no trusted document, or the runtime refuses
 * the descriptor). Never throws: no broker means every upload and download fails closed.
 *
 * `approvedOperations` is the descriptor's own set: the owner approval of 2026-12-06 covers exactly the
 * two declared routes (test/broker.test.mts pins them), and the runtime still refuses any request that
 * does not match a declared method, origin and path.
 */
export function createKaishaBroker(runtime: BrokerRuntime, env: BrokerEnv = {}): Broker | null {
  const doc = env.document === undefined ? globalThis.document : env.document;
  if (!doc?.body) return null;
  const descriptor = env.descriptor ?? runtimeDescriptor();
  try {
    const consentHost = runtime.createClientConsentHost({ document: doc });
    return runtime.createClientOperationBroker({
      runtime: descriptor,
      requestedCapabilities: REQUESTED_CAPABILITIES,
      approvedOperations: descriptor.operations,
      hostSupportedOperations: descriptor.operations.map((o) => [o.capability, o.service, o.operation] as const),
      consentHost,
    });
  } catch { return null; }
}

/** The Drive pack protocol of yataverse.com over the broker (sha256 id, receipt check, independent read-back). */
export function brokerPackTransport(broker: Broker | null): PackTransport | null {
  if (!broker) return null;
  const client = createPackClient({ broker });
  return { publish: (bytes) => client.publish(bytes), download: (id) => client.download(id) };
}
