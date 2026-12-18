export type ActorKind = "human" | "agent";
export type ConfirmMode = "none" | "card";
export type KaishaNounVerb = "kaisha.decision.record" | "kaisha.ringi.approve" | "kaisha.ledger.import";

/** kaisha.company/supported-forms (kk = 株式会社, godo = 合同会社). */
export const KAISHA_COMPANY_FORMS = ["godo", "kk"] as const;
/** The decisions kaisha.ringi/decide accepts. */
export const RINGI_DECISIONS = ["approve", "reject"] as const;

export interface TrialBalanceTotals {
  readonly assetsMinor: number;
  readonly liabilitiesMinor: number;
  readonly equityMinor: number;
  readonly revenueMinor: number;
  readonly expensesMinor: number;
}

/**
 * kaisha.books/summarize :balanced? — before closing entries,
 * assets = liabilities + equity + (revenue − expenses). Not debit = credit:
 * the trial balance kaisha imports is per category, not per side.
 */
export function trialBalanceBalanced(t: TrialBalanceTotals): boolean {
  const values = [t.assetsMinor, t.liabilitiesMinor, t.equityMinor, t.revenueMinor, t.expensesMinor];
  if (!values.every(Number.isSafeInteger)) return false;
  return t.assetsMinor === t.liabilitiesMinor + t.equityMinor + (t.revenueMinor - t.expensesMinor);
}

export interface KaishaOperationSpec {
  readonly nounVerb: KaishaNounVerb;
  readonly actionApiName: string;
  readonly targetObjectApiName: string;
  readonly confirmMode: ConfirmMode;
  readonly humanOnly: boolean;
  /** The kaisha.approval op this operation is, or null when kaisha has no such op. */
  readonly implementationOp: string | null;
  readonly summaryJa: string;
}

export const KAISHA_SEMANTIC_OPERATIONS: readonly KaishaOperationSpec[] = [
  {
    nounVerb: "kaisha.decision.record",
    actionApiName: "record-corporate-decision",
    targetObjectApiName: "CorporateDecision",
    confirmMode: "none",
    humanOnly: false,
    implementationOp: null,
    summaryJa: "会社法手続き・決議案件を未レビュー開示付きで記録する",
  },
  {
    nounVerb: "kaisha.ringi.approve",
    actionApiName: "approve-kaisha-ringi",
    targetObjectApiName: "RingiApproval",
    confirmMode: "card",
    humanOnly: true,
    implementationOp: "ringi.decide",
    summaryJa: "起案者の自己承認を禁止したうえで稟議承認を記録する",
  },
  {
    nounVerb: "kaisha.ledger.import",
    actionApiName: "import-trial-balance-snapshot",
    targetObjectApiName: "CompanyLedgerSnapshot",
    confirmMode: "card",
    humanOnly: false,
    implementationOp: null,
    summaryJa: "貸借一致を確認済みの残高試算表スナップショットを取り込む",
  },
] as const;

export const KAISHA_SCREENS = [
  { screenKey: "kaisha.schedule", primaryObjectApiName: "CorporateDecision", supportedOps: ["kaisha.decision.record"] },
  { screenKey: "kaisha.ringi", primaryObjectApiName: "RingiApproval", supportedOps: ["kaisha.ringi.approve"] },
  { screenKey: "kaisha.accounting", primaryObjectApiName: "CompanyLedgerSnapshot", supportedOps: ["kaisha.ledger.import"] },
] as const;

export interface ValidateKaishaInput {
  nounVerb: KaishaNounVerb;
  actorKind: ActorKind;
  cardConfirmed?: boolean;
  fields: Record<string, string | number | boolean>;
}

const SHA256_RE = /^[0-9a-f]{64}$/;

export function validateKaishaOperation(input: ValidateKaishaInput): KaishaOperationSpec {
  const spec = KAISHA_SEMANTIC_OPERATIONS.find((item) => item.nounVerb === input.nounVerb);
  if (!spec) {
    throw new Error(`KAISHA_UNKNOWN_OPERATION: ${String(input.nounVerb)}`);
  }

  if (spec.humanOnly && input.actorKind !== "human") {
    throw new Error("KAISHA_RINGI_HUMAN_ONLY");
  }
  if (spec.confirmMode === "card" && !input.cardConfirmed) {
    throw new Error("KAISHA_CONFIRMATION_CARD_REQUIRED");
  }

  if (input.nounVerb === "kaisha.decision.record") {
    const companyType = String(input.fields.companyType ?? "");
    if (!(KAISHA_COMPANY_FORMS as readonly string[]).includes(companyType)) {
      throw new Error("KAISHA_UNSUPPORTED_COMPANY_TYPE");
    }
    if (String(input.fields.reviewStatus ?? "") !== "unreviewed") {
      throw new Error("KAISHA_UNREVIEWED_DISCLOSURE_REQUIRED");
    }
  }

  if (input.nounVerb === "kaisha.ringi.approve") {
    const proposerId = String(input.fields.proposerId ?? "").trim();
    const approverId = String(input.fields.approverId ?? "").trim();
    const confirmationCardId = String(input.fields.confirmationCardId ?? "").trim();
    if (!proposerId || !approverId || !confirmationCardId) {
      throw new Error("KAISHA_RINGI_FIELDS_REQUIRED");
    }
    if (proposerId === approverId) {
      throw new Error("PROPOSER_SELF_APPROVAL_FORBIDDEN");
    }
    if (!(RINGI_DECISIONS as readonly string[]).includes(String(input.fields.approvalDecision ?? ""))) {
      throw new Error("KAISHA_RINGI_INVALID_DECISION");
    }
  }

  if (input.nounVerb === "kaisha.ledger.import") {
    const totals = {
      assetsMinor: Number(input.fields.assetsMinor),
      liabilitiesMinor: Number(input.fields.liabilitiesMinor),
      equityMinor: Number(input.fields.equityMinor),
      revenueMinor: Number(input.fields.revenueMinor),
      expensesMinor: Number(input.fields.expensesMinor),
    };
    if (!trialBalanceBalanced(totals)) {
      throw new Error("KAISHA_UNBALANCED_TRIAL_BALANCE");
    }
    const sha = String(input.fields.trialBalanceSha256 ?? "");
    if (!SHA256_RE.test(sha)) {
      throw new Error("KAISHA_INVALID_TRIAL_BALANCE_SHA256");
    }
  }

  return spec;
}

export function projectKaishaScreen(input: {
  screenKey: (typeof KAISHA_SCREENS)[number]["screenKey"];
  records: readonly Record<string, unknown>[];
  cursor?: string;
  pageSize?: number;
}) {
  const offset = Number(input.cursor ?? "0") || 0;
  const pageSize = Math.max(1, Math.min(50, input.pageSize ?? 20));
  const slice = input.records.slice(offset, offset + pageSize);
  const nextCursor = offset + pageSize < input.records.length ? String(offset + pageSize) : null;

  return {
    "screen/status": "ready" as const,
    screenKey: input.screenKey,
    locale: "ja" as const,
    legalReviewStatus: "unreviewed" as const,
    items: slice,
    pagination: {
      total: input.records.length,
      nextCursor,
    },
  };
}
