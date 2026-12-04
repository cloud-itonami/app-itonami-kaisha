export type ActorKind = "human" | "agent";
export type ConfirmMode = "none" | "card";
export type KaishaNounVerb = "kaisha.decision.record" | "kaisha.ringi.approve" | "kaisha.ledger.import";

export interface KaishaOperationSpec {
  readonly nounVerb: KaishaNounVerb;
  readonly actionApiName: string;
  readonly targetObjectApiName: string;
  readonly confirmMode: ConfirmMode;
  readonly humanOnly: boolean;
  readonly summaryJa: string;
}

export const KAISHA_SEMANTIC_OPERATIONS: readonly KaishaOperationSpec[] = [
  {
    nounVerb: "kaisha.decision.record",
    actionApiName: "record-corporate-decision",
    targetObjectApiName: "CorporateDecision",
    confirmMode: "none",
    humanOnly: false,
    summaryJa: "会社法手続き・決議案件を未レビュー開示付きで記録する",
  },
  {
    nounVerb: "kaisha.ringi.approve",
    actionApiName: "approve-kaisha-ringi",
    targetObjectApiName: "RingiApproval",
    confirmMode: "card",
    humanOnly: true,
    summaryJa: "起案者の自己承認を禁止したうえで稟議承認を記録する",
  },
  {
    nounVerb: "kaisha.ledger.import",
    actionApiName: "import-trial-balance-snapshot",
    targetObjectApiName: "CompanyLedgerSnapshot",
    confirmMode: "card",
    humanOnly: false,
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
    if (companyType !== "kk" && companyType !== "gk") {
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
  }

  if (input.nounVerb === "kaisha.ledger.import") {
    const debit = Number(input.fields.debitTotalMinor);
    const credit = Number(input.fields.creditTotalMinor);
    if (!Number.isSafeInteger(debit) || !Number.isSafeInteger(credit) || debit < 0 || debit !== credit) {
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
