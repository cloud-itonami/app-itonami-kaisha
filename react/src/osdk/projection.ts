// Projects the Kaisha state onto the existing OSDK object types (CorporateDecision, RingiApproval,
// CompanyLedgerSnapshot; osdk/ontology.mts). No new ontology, no copy of the ledger: Kaikei's trial
// balance stays the source of truth, and the snapshot carries only its totals and a SHA-256.
// Every value is computed by the pure rules (kaisha.bridge); this file maps names, not logic.
import { query, stateJson, type Json } from "../rules.ts";
import { sha256Hex, utf8 } from "../storage/bytes.ts";

export type OsdkFields = Record<string, string | number | boolean>;
export interface OsdkWrite { nounVerb: "kaisha.decision.record" | "kaisha.ringi.approve" | "kaisha.ledger.import"; pk: string; objectType: string; fields: OsdkFields; actorKind: "human" | "agent" }

export type LedgerProjection =
  | { status: "empty"; reason: "no-trial-balance" }                 // missing ledger / voucher: nothing is written
  | { status: "blocked"; reason: "unbalanced-trial-balance" }       // assets != liabilities + equity + net income
  | { status: "ready"; write: OsdkWrite };

export interface Projection { decisions: OsdkWrite[]; approvals: OsdkWrite[]; ledger: LedgerProjection }

const iso = (date: string | undefined): string => `${date && /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : "1970-01-01"}T00:00:00.000Z`;
const canon = (v: unknown): string =>
  v === null || typeof v !== "object" ? JSON.stringify(v)
    : Array.isArray(v) ? `[${v.map(canon).join(",")}]`
      : `{${Object.keys(v as object).sort().map((k) => `${JSON.stringify(k)}:${canon((v as Record<string, unknown>)[k])}`).join(",")}}`;

export async function projectState(stateEdn: string, today: string): Promise<Projection> {
  const s: Json = stateJson(stateEdn);
  const company = s.company;
  const form: string = company["company/form"];
  const repOk = (query("officers", stateEdn).officers as Json[]).some((o) => o.representative?.status === "ok");
  const decisions: OsdkWrite[] = [];
  const approvals: OsdkWrite[] = [];
  const decision = (id: string, kind: string, proposer: string, status: string, on: string): OsdkWrite => ({
    nounVerb: "kaisha.decision.record", objectType: "CorporateDecision", pk: id, actorKind: "human",
    fields: { decisionId: id, companyType: form, resolutionKind: kind, reviewStatus: "unreviewed", representativeAuthorityVerified: repOk, proposerId: proposer, status, updatedAt: iso(on) },
  });

  for (const row of query("ringi", stateEdn).items as Json[]) {
    const r = row.ringi;
    const id = `ringi/${r["ringi/id"]}`;
    decisions.push(decision(id, `ringi:${r["ringi/category"]}`, r["ringi/drafter"], row.status, r["ringi/submitted-on"] ?? ""));
    ((r["ringi/decisions"] ?? []) as Json[]).forEach((d, i) => {
      // Ringi decisions are human-only in the rules; the audit record carries the actor kind.
      const audit = (s.audit as Json[]).find((a) => a.type === "ringi/decide" && a.target === r["ringi/id"] && a.actor === d.by);
      approvals.push({
        nounVerb: "kaisha.ringi.approve", objectType: "RingiApproval", pk: `${id}#${i + 1}`, actorKind: audit?.kind ?? "human",
        fields: { approvalId: `${id}#${i + 1}`, decisionId: id, proposerId: r["ringi/drafter"], approverId: d.by, actorKind: audit?.kind ?? "human", approvalDecision: d.decision, confirmationCardId: `audit:${r["ringi/id"]}:${d.by}:${d.on}`, decidedAt: iso(d.on) },
      });
    });
  }
  for (const row of (query("meetings", stateEdn).meetings as Json[])) {
    for (const a of row.agendas as Json[]) {
      const res = a.agenda["agenda/result"];
      if (!res) continue;
      decisions.push(decision(`meeting/${row.meeting["meeting/id"]}/${a.agenda["agenda/id"]}`, a.agenda["agenda/matter"], `meeting:${row.meeting["meeting/body"]}`, res.status, row.meeting["meeting/date"]));
    }
  }

  const books = query("books", stateEdn, today);
  let ledger: LedgerProjection;
  if (books["rows-count"] === 0) ledger = { status: "empty", reason: "no-trial-balance" };
  else if (!books.summary["balanced?"]) ledger = { status: "blocked", reason: "unbalanced-trial-balance" };
  else {
    const fy = books.fy ?? today;
    const sm = books.summary;
    const id = `books/${fy}`;
    // Yen has no minor unit, so the *Minor fields hold whole yen.
    ledger = {
      status: "ready",
      write: {
        nounVerb: "kaisha.ledger.import", objectType: "CompanyLedgerSnapshot", pk: `ledger/${fy}`, actorKind: "human",
        fields: {
          snapshotId: `ledger/${fy}`, decisionId: id, fiscalPeriod: `FY${fy}`,
          trialBalanceSha256: await sha256Hex(utf8(canon(s.financials["fs/rows"]))),
          assetsMinor: sm.assets, liabilitiesMinor: sm.liabilities, equityMinor: sm.equity, revenueMinor: sm.revenue, expensesMinor: sm.expenses,
          stage: (books.history as Json[]).at(-1)?.step ?? "imported", recordedAt: iso(books["imported-on"] ?? today),
        },
      },
    };
    decisions.push(decision(id, "trial-balance-import", "kaikei", "recorded", books["imported-on"] ?? today));
  }
  return { decisions, approvals, ledger };
}
