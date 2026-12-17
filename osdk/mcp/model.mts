// Kaisha MCP App (AWAI-4506): shared types, typed company ID, authorization and deterministic errors.
// Pure TypeScript with zero node:* imports and zero network access. Read-only by construction.

/** A typed company ID: `company:<slug>`. A bare string is never accepted as a company reference. */
export type CompanyId = `company:${string}`;
const COMPANY_ID_RE = /^company:[a-z0-9][a-z0-9-]{2,62}$/;

export const KAISHA_PLUGIN_ID = "plugin:kaisha";
export const KAISHA_READ_CAPABILITY = "kaisha:read";
export const KAISHA_RESOURCE_BASE = "ui://itonami/kaisha/company";
export const KAISHA_READ_TOOL = "kaisha.company.read";
export const KAISHA_TOOL_NAMES = [KAISHA_READ_TOOL] as const;
export const KAISHA_MIME_TYPE = "text/html;profile=mcp-app";
export const KAISHA_SANDBOX_POLICY = "allow-scripts";
export const KAISHA_CSP_POLICY =
  "default-src 'none'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'";

export const KAISHA_ERROR_CODES = {
  COMPANY_ID_REQUIRED: "KAISHA_COMPANY_ID_REQUIRED",
  COMPANY_ID_INVALID: "KAISHA_COMPANY_ID_INVALID",
  CROSS_COMPANY_DENIED: "KAISHA_CROSS_COMPANY_DENIED",
  PERMISSION_DENIED: "KAISHA_PERMISSION_DENIED",
  COMPANY_NOT_FOUND: "KAISHA_COMPANY_NOT_FOUND",
  RESOURCE_URI_INVALID: "KAISHA_RESOURCE_URI_INVALID",
  UNKNOWN_TOOL: "KAISHA_UNKNOWN_TOOL",
  READ_ONLY: "KAISHA_READ_ONLY",
} as const;
export type KaishaErrorCode = (typeof KAISHA_ERROR_CODES)[keyof typeof KAISHA_ERROR_CODES];

export class KaishaMcpError extends Error {
  readonly code: KaishaErrorCode;
  constructor(code: KaishaErrorCode, message: string) {
    super(message);
    this.name = "KaishaMcpError";
    this.code = code;
  }
  toJSON() {
    return { code: this.code, message: this.message };
  }
}

export function parseCompanyId(value: unknown): CompanyId {
  if (value === undefined || value === null || value === "") {
    throw new KaishaMcpError(KAISHA_ERROR_CODES.COMPANY_ID_REQUIRED, "companyId is required on every Kaisha read.");
  }
  if (typeof value !== "string" || !COMPANY_ID_RE.test(value)) {
    throw new KaishaMcpError(KAISHA_ERROR_CODES.COMPANY_ID_INVALID, "companyId must be a typed ID of the form company:<slug>.");
  }
  return value as CompanyId;
}

export interface KaishaGrant {
  readonly pluginId: string;
  readonly capability: string;
  /** Exact company ID, `company:prefix*`, or `*` (same matching as the Itonami host `scopeMatchesPattern`). */
  readonly scopePattern: string;
  readonly status: "active" | "revoked";
}

export interface KaishaCaller {
  readonly principalId: string;
  /** The one company this session is bound to. A read for any other company is a cross-company read. */
  readonly boundCompanyId: CompanyId | null;
  readonly grants: readonly KaishaGrant[];
}

function scopeMatches(pattern: string, target: string): boolean {
  return pattern
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .some((entry) => entry === "*" || entry === target || (entry.endsWith("*") && target.startsWith(entry.slice(0, -1))));
}

/**
 * The only authorization gate. Order is fixed so errors are deterministic:
 * typed ID -> bound-company check (cross-company) -> active kaisha:read grant for exactly that company.
 * It runs before any data is looked up, so a denied caller cannot learn whether a company exists.
 */
export function authorizeRead(caller: KaishaCaller | undefined, rawCompanyId: unknown): CompanyId {
  const companyId = parseCompanyId(rawCompanyId);
  if (!caller || caller.boundCompanyId === null) {
    throw new KaishaMcpError(KAISHA_ERROR_CODES.PERMISSION_DENIED, "No session company is bound; Kaisha read denied.");
  }
  if (caller.boundCompanyId !== companyId) {
    throw new KaishaMcpError(KAISHA_ERROR_CODES.CROSS_COMPANY_DENIED, "Requested company differs from the session company; Kaisha read denied.");
  }
  const granted = caller.grants.some(
    (g) => g.pluginId === KAISHA_PLUGIN_ID && g.status === "active" && g.capability === KAISHA_READ_CAPABILITY && scopeMatches(g.scopePattern, companyId),
  );
  if (!granted) {
    throw new KaishaMcpError(KAISHA_ERROR_CODES.PERMISSION_DENIED, "Missing active kaisha:read grant for this company; Kaisha read denied.");
  }
  return companyId;
}

// ---- Records, in the shape of the existing Kaisha OSDK object types (osdk/ontology.mts).

export interface DecisionRecord {
  decisionId: string; companyType: string; resolutionKind: string; reviewStatus: string;
  representativeAuthorityVerified: boolean; proposerId: string; status: string; updatedAt: string;
}
export interface RingiRecord {
  approvalId: string; decisionId: string; proposerId: string; approverId: string; actorKind: string;
  approvalDecision: string; confirmationCardId: string; decidedAt: string;
}
export interface SnapshotRecord {
  snapshotId: string; decisionId: string; fiscalPeriod: string; trialBalanceSha256: string;
  assetsMinor: number; liabilitiesMinor: number; equityMinor: number; revenueMinor: number; expensesMinor: number;
  stage: string; recordedAt: string;
}

/** Kaikei's read envelope for one imported trial balance (CSV `科目,区分,金額`; see src/kaisha/books.cljc). */
export interface KaikeiSnapshotMeta {
  snapshotId: string;
  kaikeiRef: string;
  format: "kaikei-trial-balance-csv/v1";
  periodStart: string;
  periodEnd: string;
  /** Voucher references exactly as the caller supplied them; they are validated, never trusted. */
  suppliedVoucherRefs: readonly { ref: unknown; sha256: unknown }[];
}

export interface CompanyBundle {
  companyId: CompanyId;
  displayName: string;
  companyType: string;
  synthetic: boolean;
  decisions: readonly DecisionRecord[];
  ringi: readonly RingiRecord[];
  snapshots: readonly SnapshotRecord[];
  kaikeiMeta: readonly KaikeiSnapshotMeta[];
  /** What Kaikei actually holds for this company: voucher ref -> sha256. */
  kaikeiVoucherIndex: Readonly<Record<string, string>>;
}

/** The single data seam. Implementations must return only the bundle of the requested company. */
export interface KaishaDataSource {
  readonly sourceKind: string;
  loadCompany(companyId: CompanyId): Promise<CompanyBundle | null>;
}
