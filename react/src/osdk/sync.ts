// Writes a Projection to the on-device host through the generated OSDK actions. Confirmation tiers are
// kept: every write passes validateKaishaOperation (human-only ringi, confirmation card, proposer
// self-approval ban, balanced trial balance, unreviewed disclosure) and then the host's own
// VALIDATE_ONLY before VALIDATE_AND_EXECUTE. Only the three existing actions are used.
import type { Client } from "@osdk/client";
import { validateKaishaOperation, type KaishaNounVerb } from "../../../osdk/semantic-view.mts";
import { $Actions, $Objects } from "../../../osdk/sdk/dist/index.js";
import type { OsdkWrite, Projection } from "./projection.ts";

const ACTIONS = {
  "kaisha.decision.record": $Actions.recordCorporateDecision,
  "kaisha.ringi.approve": $Actions.approveKaishaRingi,
  "kaisha.ledger.import": $Actions.importTrialBalanceSnapshot,
} as const;
const OBJECTS = { CorporateDecision: $Objects.CorporateDecision, RingiApproval: $Objects.RingiApproval, CompanyLedgerSnapshot: $Objects.CompanyLedgerSnapshot } as const;

export interface SyncResult { applied: string[]; skipped: { pk: string; reason: string }[] }

export interface SyncOptions {
  /** True only after the person confirmed the card for `kaisha.ledger.import`. Without it the ledger is not written. */
  ledgerCardConfirmed?: boolean;
}

async function exists(client: Client, w: OsdkWrite): Promise<boolean> {
  try { await (client as any)(OBJECTS[w.objectType as keyof typeof OBJECTS]).fetchOne(w.pk); return true; } catch { return false; }
}

async function writeOne(client: Client, w: OsdkWrite, cardConfirmed: boolean, out: SyncResult): Promise<void> {
  try {
    validateKaishaOperation({ nounVerb: w.nounVerb as KaishaNounVerb, actorKind: w.actorKind, cardConfirmed, fields: w.fields });
  } catch (e) { out.skipped.push({ pk: w.pk, reason: (e as Error).message.split(":")[0]! }); return; }
  if (await exists(client, w)) { out.skipped.push({ pk: w.pk, reason: "already-recorded" }); return; }
  const run = (client as any)(ACTIONS[w.nounVerb]);
  const dry = await run.applyAction(w.fields, { $validateOnly: true });
  if (dry?.result !== "VALID") { out.skipped.push({ pk: w.pk, reason: "OSDK_VALIDATION_REJECTED" }); return; }
  await run.applyAction(w.fields, { $returnEdits: true });
  out.applied.push(w.pk);
}

export async function applyProjection(client: Client, p: Projection, o: SyncOptions = {}): Promise<SyncResult> {
  const out: SyncResult = { applied: [], skipped: [] };
  // Decisions first: approvals and ledger snapshots link to them by decisionId.
  for (const w of p.decisions) await writeOne(client, w, true, out);
  // The ringi card was confirmed in the app when the decision was made (the audit record is its id).
  for (const w of p.approvals) await writeOne(client, w, true, out);
  if (p.ledger.status === "ready") {
    if (o.ledgerCardConfirmed) await writeOne(client, p.ledger.write, true, out);
    else out.skipped.push({ pk: p.ledger.write.pk, reason: "KAISHA_CONFIRMATION_CARD_REQUIRED" });
  }
  return out;
}
