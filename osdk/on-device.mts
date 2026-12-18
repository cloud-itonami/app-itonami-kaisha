// Kaisha's Foundry v2 API on the device, with encrypted pins on yataverse.com (decision
// 2026-12-06). The host and pin layer come from cloud-itonami/itonami-lib, pinned by commit SHA
// in package.json. The official @osdk/client talks to the host over a virtual origin, so reads
// and actions never leave the device; only a sealed pack is ever uploaded, through the broker.

import { createClient, type Client } from "@osdk/client";
import {
  InProcessFoundryHost,
  VIRTUAL_ORIGIN,
  createSnapshotPinner,
  loadOntologyModel,
  ontologyRidOf,
  parseOntologyIr,
  type Broker,
  type ParsedModel,
} from "@itonami/series-app/osdk-host";
import { ONTOLOGY_API_NAME } from "./client.mts";

export const KAISHA_ONTOLOGY_RID = ontologyRidOf(ONTOLOGY_API_NAME);

export interface KaishaOnDeviceOptions {
  /** The 32-byte store key (kept by the device's key custody, never sent). */
  keyBytes: Uint8Array;
  storeId?: string;
  /** The canonical broker; needed only to pin or restore. */
  broker?: Broker;
  /** WebView: the text of osdk/ontology.json. Node: omitted, read from disk. */
  ontologyText?: string;
}

export interface KaishaOnDevice {
  host: InProcessFoundryHost;
  client: Client;
  pin(): Promise<{ packId: string; rootCid: string; commitSeq: number }>;
  restore(packId: string, trustedAnchorSeq?: number): Promise<{ commitSeq: number }>;
}

async function kaishaModel(ontologyText?: string): Promise<ParsedModel> {
  const meta = { id: ONTOLOGY_API_NAME, displayName: "Kaisha" };
  return ontologyText === undefined
    ? loadOntologyModel(new URL("./ontology.json", import.meta.url), meta)
    : parseOntologyIr(ontologyText, meta);
}

export async function createKaishaOnDevice(options: KaishaOnDeviceOptions): Promise<KaishaOnDevice> {
  const model = await kaishaModel(options.ontologyText);
  const host = new InProcessFoundryHost({ model, keyBytes: options.keyBytes, storeId: options.storeId ?? "kaisha-store-default" });
  const client = createClient(VIRTUAL_ORIGIN, KAISHA_ONTOLOGY_RID, async () => "on-device", { logger: undefined }, host.fetchFn);
  const pinner = () => {
    if (!options.broker) throw new Error("KAISHA_PIN_NEEDS_BROKER");
    return createSnapshotPinner(host, options.keyBytes, { broker: options.broker });
  };
  return {
    host,
    client,
    pin: () => pinner().pin(),
    restore: (packId, anchor) => pinner().restore(packId, anchor),
  };
}
