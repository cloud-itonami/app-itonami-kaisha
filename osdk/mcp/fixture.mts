// Synthetic fixture for the Kaisha MCP App (AWAI-4506). Entirely fictional; no production data.
// Two synthetic companies exist so isolation is testable: a session bound to -001 can never read -002.
import type { CompanyBundle, CompanyId, KaishaCaller, KaishaDataSource } from "./model.mts";
import { KAISHA_PLUGIN_ID, KAISHA_READ_CAPABILITY } from "./model.mts";

export const SYNTHETIC_COMPANY_A = "company:synthetic-kaisha-001" as CompanyId;
export const SYNTHETIC_COMPANY_B = "company:synthetic-kaisha-002" as CompanyId;

/** The Kaikei trial balance CSV (科目,区分,金額) behind SYNTHETIC snapshot snap-001-fy2026; assets 1000000 = 300000 + 500000 + (400000 - 200000). */
export const SYNTHETIC_TRIAL_BALANCE_CSV = "科目,区分,金額\n現金,資産,1000000\n借入金,負債,300000\n資本金,純資産,500000\n売上,収益,400000\n経費,費用,200000\n";
/** sha256 of SYNTHETIC_TRIAL_BALANCE_CSV (UTF-8); asserted by the tests. */
export const SYNTHETIC_TRIAL_BALANCE_SHA256 = "b8fec98211a2336af1418dbc6542e99665b28e5d121440ec0c168a29f2f85a8e";

const V1 = "kaikei:voucher:synthetic-kaisha-001:0001";
const V2 = "kaikei:voucher:synthetic-kaisha-001:0002";
const V3 = "kaikei:voucher:synthetic-kaisha-001:0003";
const H = (c: string) => c.repeat(64);

export const FIXTURE_COMPANIES: readonly CompanyBundle[] = [
  {
    companyId: SYNTHETIC_COMPANY_A,
    displayName: "合成株式会社 / Synthetic KK 001 (fixture)",
    companyType: "kk",
    synthetic: true,
    decisions: [
      { decisionId: "dec-001-a", companyType: "kk", resolutionKind: "approve-financials", reviewStatus: "unreviewed", representativeAuthorityVerified: false, proposerId: "person-synthetic-1", status: "proposed", updatedAt: "2026-12-01T00:00:00.000Z" },
      { decisionId: "dec-001-b", companyType: "kk", resolutionKind: "appoint-director", reviewStatus: "unreviewed", representativeAuthorityVerified: false, proposerId: "person-synthetic-2", status: "proposed", updatedAt: "2026-12-02T00:00:00.000Z" },
    ],
    ringi: [
      { approvalId: "rng-001-a", decisionId: "dec-001-a", proposerId: "person-synthetic-1", approverId: "person-synthetic-9", actorKind: "human", approvalDecision: "approve", confirmationCardId: "card-synthetic-001", decidedAt: "2026-12-03T00:00:00.000Z" },
    ],
    snapshots: [
      { snapshotId: "snap-001-fy2026", decisionId: "dec-001-a", fiscalPeriod: "FY2026", trialBalanceSha256: SYNTHETIC_TRIAL_BALANCE_SHA256, assetsMinor: 1000000, liabilitiesMinor: 300000, equityMinor: 500000, revenueMinor: 400000, expensesMinor: 200000, stage: "imported", recordedAt: "2026-12-04T00:00:00.000Z" },
    ],
    kaikeiMeta: [
      {
        snapshotId: "snap-001-fy2026",
        kaikeiRef: "kaikei:trial-balance:synthetic-kaisha-001:fy2026",
        format: "kaikei-trial-balance-csv/v1",
        periodStart: "2026-04-01",
        periodEnd: "2027-03-31",
        suppliedVoucherRefs: [
          { ref: V1, sha256: H("a") }, // matches the Kaikei index
          { ref: V2, sha256: H("b") }, // well-formed but absent from Kaikei -> missing
          { ref: V3, sha256: H("d") }, // present in Kaikei with another hash -> hash-mismatch
          { ref: "not a voucher ref", sha256: "zz" }, // malformed -> invalid
        ],
      },
    ],
    kaikeiVoucherIndex: { [V1]: H("a"), [V3]: H("c") },
  },
  {
    companyId: SYNTHETIC_COMPANY_B,
    displayName: "合成合同会社 / Synthetic GK 002 (fixture)",
    companyType: "godo",
    synthetic: true,
    decisions: [
      { decisionId: "dec-002-a", companyType: "godo", resolutionKind: "member-consent", reviewStatus: "unreviewed", representativeAuthorityVerified: false, proposerId: "person-synthetic-5", status: "proposed", updatedAt: "2026-12-05T00:00:00.000Z" },
    ],
    ringi: [],
    snapshots: [],
    kaikeiMeta: [],
    kaikeiVoucherIndex: {},
  },
];

/** Documented permission model of the fixture (also in mcp/README.md). */
export const FIXTURE_CALLERS: Readonly<Record<string, KaishaCaller>> = {
  /** Bound to company 001 with an active kaisha:read grant for exactly company 001. */
  readerA: { principalId: "principal:synthetic-reader-a", boundCompanyId: SYNTHETIC_COMPANY_A, grants: [{ pluginId: KAISHA_PLUGIN_ID, capability: KAISHA_READ_CAPABILITY, scopePattern: SYNTHETIC_COMPANY_A, status: "active" }] },
  /** Bound to company 001 but holds no grant. */
  noGrant: { principalId: "principal:synthetic-no-grant", boundCompanyId: SYNTHETIC_COMPANY_A, grants: [] },
  /** Bound to company 001; its grant was revoked. */
  revoked: { principalId: "principal:synthetic-revoked", boundCompanyId: SYNTHETIC_COMPANY_A, grants: [{ pluginId: KAISHA_PLUGIN_ID, capability: KAISHA_READ_CAPABILITY, scopePattern: SYNTHETIC_COMPANY_A, status: "revoked" }] },
  /** Bound to company 002 only. */
  readerB: { principalId: "principal:synthetic-reader-b", boundCompanyId: SYNTHETIC_COMPANY_B, grants: [{ pluginId: KAISHA_PLUGIN_ID, capability: KAISHA_READ_CAPABILITY, scopePattern: SYNTHETIC_COMPANY_B, status: "active" }] },
  /** Wildcard grant but still bound to company 001: the binding, not the grant, stops cross-company reads. */
  wildcardA: { principalId: "principal:synthetic-wildcard-a", boundCompanyId: SYNTHETIC_COMPANY_A, grants: [{ pluginId: KAISHA_PLUGIN_ID, capability: KAISHA_READ_CAPABILITY, scopePattern: "*", status: "active" }] },
};

export const fixtureDataSource: KaishaDataSource = {
  sourceKind: "fixture:synthetic",
  async loadCompany(companyId) {
    return FIXTURE_COMPANIES.find((c) => c.companyId === companyId) ?? null;
  },
};
