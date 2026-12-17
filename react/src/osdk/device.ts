// The on-device Foundry v2 host for Kaisha's ontology (osdk/ontology.json) and its encrypted pins on
// yataverse.com. Same wiring as osdk/on-device.mts (itonami-lib osdk-host, pinned by commit SHA);
// reads and actions stay on the device, only a sealed pack leaves, through the broker.
import { createClient, type Client } from "@osdk/client";
import {
  InProcessFoundryHost, VIRTUAL_ORIGIN, createSnapshotPinner, ontologyRidOf, parseOntologyIr, type Broker,
} from "@itonami/series-app/osdk-host";
import ontologyIr from "../../../osdk/ontology.json" with { type: "json" };
import { sha256Hex, utf8 } from "../storage/bytes.ts";
import type { CompanyId } from "../storage/company-id.ts";
import { KaishaStoreError } from "../storage/errors.ts";

export const ONTOLOGY_API_NAME = "itonami-kaisha";
export const ONTOLOGY_RID = ontologyRidOf(ONTOLOGY_API_NAME);

export interface KaishaDevice {
  host: InProcessFoundryHost;
  client: Client;
  pin(): Promise<{ packId: string; rootCid: string; commitSeq: number }>;
  restore(packId: string, trustedAnchorSeq?: number): Promise<{ commitSeq: number }>;
}

/** One host per company: the store id is derived from the companyId, so packs never mix companies. */
export async function createDevice(o: { companyId: CompanyId; keyBytes: Uint8Array; broker?: Broker | null }): Promise<KaishaDevice> {
  const model = parseOntologyIr(JSON.stringify(ontologyIr), { id: ONTOLOGY_API_NAME, displayName: "Kaisha" });
  const storeId = `kaisha-${(await sha256Hex(utf8(o.companyId))).slice(0, 32)}`;
  const host = new InProcessFoundryHost({ model, keyBytes: o.keyBytes, storeId });
  const client = createClient(VIRTUAL_ORIGIN, ONTOLOGY_RID, async () => "on-device", { logger: undefined }, host.fetchFn);
  const pinner = () => {
    // No broker, no upload: the pin is refused rather than sent around the broker.
    if (!o.broker) throw new KaishaStoreError("KAISHA_STORE_UNAVAILABLE", "the Kotoba client-runtime broker is not available");
    return createSnapshotPinner(host, o.keyBytes, { broker: o.broker });
  };
  return { host, client, pin: async () => pinner().pin(), restore: async (id, anchor) => pinner().restore(id, anchor) };
}
