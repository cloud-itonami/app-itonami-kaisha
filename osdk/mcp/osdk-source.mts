// KaishaDataSource backed by the existing Kaisha OSDK client (on-device host or Foundry v2 API).
// It reads the three existing object types through the generated SDK; it never writes (no applyAction here).
import type { Client } from "@osdk/client";
import { $Objects } from "../sdk/dist/index.js";
import type { CompanyBundle, CompanyId, DecisionRecord, KaishaDataSource, KaikeiSnapshotMeta, RingiRecord, SnapshotRecord } from "./model.mts";

/** The OSDK objects carry no company property, so the registry binds a typed company ID to record keys. */
export interface CompanyRegistryEntry {
  companyId: CompanyId; displayName: string; companyType: string; synthetic: boolean;
  decisionIds: readonly string[]; ringiIds: readonly string[]; snapshotIds: readonly string[];
  kaikeiMeta: readonly KaikeiSnapshotMeta[]; kaikeiVoucherIndex: Readonly<Record<string, string>>;
}

const pick = <T extends object>(o: Record<string, unknown>, keys: readonly (keyof T)[]): T =>
  Object.fromEntries(keys.map((k) => [k, o[k as string]])) as T;
const iso = (v: unknown) => (typeof v === "string" ? v : v instanceof Date ? v.toISOString() : String(v));

export function createOsdkSource(client: Client, registry: readonly CompanyRegistryEntry[]): KaishaDataSource {
  return {
    sourceKind: "osdk:itonami-kaisha",
    async loadCompany(companyId): Promise<CompanyBundle | null> {
      const e = registry.find((r) => r.companyId === companyId);
      if (!e) return null;
      const one = async (type: typeof $Objects.CorporateDecision | typeof $Objects.RingiApproval | typeof $Objects.CompanyLedgerSnapshot, id: string) =>
        (await (client as any)(type).fetchOne(id)) as Record<string, unknown>;
      const decisions = await Promise.all(e.decisionIds.map(async (id) => {
        const o = await one($Objects.CorporateDecision, id);
        return { ...pick<DecisionRecord>(o, ["decisionId", "companyType", "resolutionKind", "reviewStatus", "representativeAuthorityVerified", "proposerId", "status"]), updatedAt: iso(o.updatedAt) } as DecisionRecord;
      }));
      const ringi = await Promise.all(e.ringiIds.map(async (id) => {
        const o = await one($Objects.RingiApproval, id);
        return { ...pick<RingiRecord>(o, ["approvalId", "decisionId", "proposerId", "approverId", "actorKind", "approvalDecision", "confirmationCardId"]), decidedAt: iso(o.decidedAt) } as RingiRecord;
      }));
      const snapshots = await Promise.all(e.snapshotIds.map(async (id) => {
        const o = await one($Objects.CompanyLedgerSnapshot, id);
        return { ...pick<SnapshotRecord>(o, ["snapshotId", "decisionId", "fiscalPeriod", "trialBalanceSha256", "assetsMinor", "liabilitiesMinor", "equityMinor", "revenueMinor", "expensesMinor", "stage"]), recordedAt: iso(o.recordedAt) } as SnapshotRecord;
      }));
      return { companyId: e.companyId, displayName: e.displayName, companyType: e.companyType, synthetic: e.synthetic, decisions, ringi, snapshots, kaikeiMeta: e.kaikeiMeta, kaikeiVoucherIndex: e.kaikeiVoucherIndex };
    },
  };
}
