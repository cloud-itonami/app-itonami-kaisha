// The ONE typed projection of a company for the Kaisha MCP App (AWAI-4506).
// The MCP read tool and the ui:// resource both call projectCompany(); nothing else builds this shape.
// Kaikei stays the ledger: snapshots carry only the Kaikei read-format hash/ref/totals, never ledger entries.
import { trialBalanceBalanced } from "../semantic-view.mts";
import {
  authorizeRead, KAISHA_ERROR_CODES, KaishaMcpError,
  type CompanyBundle, type CompanyId, type KaishaCaller, type KaishaDataSource,
} from "./model.mts";

export const PROJECTION_SCHEMA = "kaisha.company-view/v1";
const SHA256_RE = /^[0-9a-f]{64}$/;
const VOUCHER_REF_RE = /^kaikei:voucher:[a-z0-9][a-z0-9-]{2,62}:[0-9]{4,}$/;

export type VoucherState = "verified" | "missing" | "hash-mismatch" | "invalid";

export interface Provenance {
  readonly source: string;
  readonly ref: string;
  /** sha256 of the canonical JSON of the source record, or the Kaikei-supplied hash for Kaikei-owned data. */
  readonly sha256: string | null;
  readonly hashKind: "osdk-record-canonical-json" | "kaikei-trial-balance-csv" | "kaikei-voucher";
}

export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const shown = (v: unknown): string => (typeof v === "string" ? v.slice(0, 200) : (JSON.stringify(v) ?? "undefined").slice(0, 200));

export function classifyVoucher(ref: unknown, sha: unknown, index: Readonly<Record<string, string>>): VoucherState {
  if (typeof ref !== "string" || !VOUCHER_REF_RE.test(ref) || typeof sha !== "string" || !SHA256_RE.test(sha)) return "invalid";
  if (!Object.hasOwn(index, ref)) return "missing";
  return index[ref] === sha ? "verified" : "hash-mismatch";
}

export async function projectBundle(b: CompanyBundle, sourceKind: string) {
  const decisionIds = new Set(b.decisions.map((d) => d.decisionId));
  const byId = <T,>(key: (x: T) => string) => (x: T, y: T) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0);

  const resolutions = await Promise.all(
    [...b.decisions].sort(byId((d) => d.decisionId)).map(async (d) => ({
      companyId: b.companyId, ...d,
      provenance: { source: "osdk:CorporateDecision", ref: d.decisionId, sha256: await sha256Hex(canonicalJson(d)), hashKind: "osdk-record-canonical-json" } as Provenance,
    })),
  );
  const ringi = await Promise.all(
    b.ringi.filter((r) => decisionIds.has(r.decisionId)).sort(byId((r) => r.approvalId)).map(async (r) => ({
      companyId: b.companyId, ...r, linkedResolutionId: r.decisionId,
      provenance: { source: "osdk:RingiApproval", ref: r.approvalId, sha256: await sha256Hex(canonicalJson(r)), hashKind: "osdk-record-canonical-json" } as Provenance,
    })),
  );
  const snapshots = b.snapshots.filter((s) => decisionIds.has(s.decisionId)).sort(byId((s) => s.snapshotId));
  const trialBalances = snapshots.map((s) => {
    const meta = b.kaikeiMeta.find((m) => m.snapshotId === s.snapshotId);
    return {
      companyId: b.companyId, ...s, linkedResolutionId: s.decisionId,
      balanced: trialBalanceBalanced(s),
      accountingPeriod: { fiscalPeriod: s.fiscalPeriod, start: meta?.periodStart ?? null, end: meta?.periodEnd ?? null },
      kaikeiRef: meta?.kaikeiRef ?? null,
      kaikeiFormat: meta?.format ?? null,
      provenance: { source: "kaikei:trial-balance", ref: meta?.kaikeiRef ?? s.snapshotId, sha256: s.trialBalanceSha256, hashKind: "kaikei-trial-balance-csv" } as Provenance,
    };
  });
  const vouchers = snapshots.flatMap((s) => {
    const meta = b.kaikeiMeta.find((m) => m.snapshotId === s.snapshotId);
    return (meta?.suppliedVoucherRefs ?? []).map((v) => {
      const state = classifyVoucher(v.ref, v.sha256, b.kaikeiVoucherIndex);
      return {
        companyId: b.companyId,
        snapshotId: s.snapshotId,
        accountingPeriod: { fiscalPeriod: s.fiscalPeriod, start: meta?.periodStart ?? null, end: meta?.periodEnd ?? null },
        state,
        suppliedRef: shown(v.ref),
        suppliedSha256: shown(v.sha256),
        expectedSha256: state === "hash-mismatch" ? b.kaikeiVoucherIndex[v.ref as string]! : null,
        provenance: { source: "kaikei:voucher-index", ref: shown(v.ref), sha256: typeof v.sha256 === "string" && SHA256_RE.test(v.sha256) ? v.sha256 : null, hashKind: "kaikei-voucher" } as Provenance,
      };
    });
  }).sort(byId((v) => `${v.snapshotId}\u0000${v.suppliedRef}`));

  return {
    schema: PROJECTION_SCHEMA,
    ok: true as const,
    readOnly: true as const,
    company: { companyId: b.companyId, displayName: b.displayName, companyType: b.companyType, synthetic: b.synthetic, legalReviewStatus: "unreviewed" as const },
    source: sourceKind,
    sections: { resolutions, ringi, trialBalances, vouchers },
    counts: {
      resolutions: resolutions.length, ringi: ringi.length, trialBalances: trialBalances.length, vouchers: vouchers.length,
      vouchersNotVerified: vouchers.filter((v) => v.state !== "verified").length,
    },
  };
}
export type CompanyProjection = Awaited<ReturnType<typeof projectBundle>>;

export interface ProjectionError { schema: typeof PROJECTION_SCHEMA; ok: false; readOnly: true; error: { code: string; message: string } }

/** Authorize, then project. The only entry point used by both the tool and the ui:// resource. */
export async function projectCompany(source: KaishaDataSource, caller: KaishaCaller | undefined, rawCompanyId: unknown): Promise<CompanyProjection> {
  const companyId: CompanyId = authorizeRead(caller, rawCompanyId);
  const bundle = await source.loadCompany(companyId);
  if (!bundle || bundle.companyId !== companyId) {
    throw new KaishaMcpError(KAISHA_ERROR_CODES.COMPANY_NOT_FOUND, "No such company in this Kaisha source.");
  }
  return projectBundle(bundle, source.sourceKind);
}

export function errorProjection(e: unknown): ProjectionError {
  if (e instanceof KaishaMcpError) return { schema: PROJECTION_SCHEMA, ok: false, readOnly: true, error: e.toJSON() };
  throw e;
}
