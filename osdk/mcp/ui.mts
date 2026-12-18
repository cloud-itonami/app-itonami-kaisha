// Read-only UI resource: a pure function of the projection (or of an authorization error).
// No controls, no forms, no script, no network (CSP connect-src 'none'); every value is HTML-escaped.
import type { CompanyProjection, ProjectionError } from "./projection.mts";
import { KAISHA_CSP_POLICY } from "./model.mts";

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const hashCell = (h: string | null) => (h ? `<code class="hash">${esc(h)}</code>` : `<span class="muted">no hash</span>`);
const prov = (p: { source: string; ref: string; sha256: string | null; hashKind: string }) =>
  `<div class="prov">provenance: ${esc(p.source)} · ref <code>${esc(p.ref)}</code> · ${esc(p.hashKind)} ${hashCell(p.sha256)}</div>`;
const period = (p: { fiscalPeriod: string; start: string | null; end: string | null }) =>
  `${esc(p.fiscalPeriod)} (${esc(p.start ?? "?")} – ${esc(p.end ?? "?")})`;

const STYLE = `body{font:14px/1.5 system-ui,sans-serif;margin:0;padding:12px;max-width:640px}h1{font-size:18px;margin:0 0 4px}h2{font-size:15px;margin:16px 0 6px}
.card{border:1px solid #8884;border-radius:8px;padding:8px;margin:6px 0}.muted{opacity:.7}.hash{word-break:break-all;font-size:11px}.prov{font-size:12px;opacity:.85;word-break:break-all}
.state{font-weight:700}.state-missing,.state-invalid,.state-hash-mismatch{color:#b00020}.state-verified{color:#0a7d33}.err{border:2px solid #b00020;padding:8px;border-radius:8px}`;

const page = (body: string) =>
  `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
  `<meta http-equiv="Content-Security-Policy" content="${esc(KAISHA_CSP_POLICY)}"><title>Kaisha (read-only)</title><style>${STYLE}</style></head><body>${body}</body></html>`;

export function renderKaishaHtml(view: CompanyProjection | ProjectionError): string {
  if (!view.ok) {
    return page(`<h1>Kaisha 会社 / Company (read-only)</h1><div class="err" role="alert" data-error-code="${esc(view.error.code)}"><b>${esc(view.error.code)}</b><br>${esc(view.error.message)}</div>`);
  }
  const { company: c, sections: s, counts } = view;
  const none = `<p class="muted">なし / none</p>`;
  const resolutions = s.resolutions.map((r) =>
    `<div class="card"><b>${esc(r.resolutionKind)}</b> · ${esc(r.decisionId)} · status ${esc(r.status)} · review ${esc(r.reviewStatus)}<br>company <code>${esc(r.companyId)}</code> · updated ${esc(r.updatedAt)}${prov(r.provenance)}</div>`).join("") || none;
  const ringi = s.ringi.map((r) =>
    `<div class="card"><b>${esc(r.approvalDecision)}</b> · ${esc(r.approvalId)} → resolution ${esc(r.linkedResolutionId)}<br>approver ${esc(r.approverId)} (${esc(r.actorKind)}) · card ${esc(r.confirmationCardId)} · decided ${esc(r.decidedAt)}${prov(r.provenance)}</div>`).join("") || none;
  const tbs = s.trialBalances.map((t) =>
    `<div class="card"><b>${period(t.accountingPeriod)}</b> · ${esc(t.snapshotId)} → resolution ${esc(t.linkedResolutionId)} · ${t.balanced ? "balanced" : "UNBALANCED"}<br>assets ${esc(t.assetsMinor)} / liabilities ${esc(t.liabilitiesMinor)} / equity ${esc(t.equityMinor)} / revenue ${esc(t.revenueMinor)} / expenses ${esc(t.expensesMinor)} · recorded ${esc(t.recordedAt)}<br>kaikei <code>${esc(t.kaikeiRef)}</code>${prov(t.provenance)}</div>`).join("") || none;
  const vouchers = s.vouchers.map((v) =>
    `<div class="card" data-voucher-state="${esc(v.state)}"><span class="state state-${esc(v.state)}">${v.state === "verified" ? "OK verified" : `NOT VERIFIED: ${esc(v.state)}`}</span> · snapshot ${esc(v.snapshotId)} · ${period(v.accountingPeriod)}<br>supplied ref <code>${esc(v.suppliedRef)}</code><br>supplied hash ${hashCell(v.suppliedSha256)}${v.expectedSha256 ? `<br>kaikei hash ${hashCell(v.expectedSha256)}` : ""}${prov(v.provenance)}</div>`).join("") || none;
  return page(
    `<h1>${esc(c.displayName)}</h1><div class="muted">company <code>${esc(c.companyId)}</code> · ${esc(c.companyType)}${c.synthetic ? " · SYNTHETIC fixture" : ""} · legal review: ${esc(c.legalReviewStatus)} · read-only · source ${esc(view.source)}</div>` +
    `<h2>決議 Resolutions (${counts.resolutions})</h2>${resolutions}<h2>稟議 Ringi (${counts.ringi})</h2>${ringi}` +
    `<h2>試算表 Trial balance snapshots from Kaikei (${counts.trialBalances})</h2>${tbs}` +
    `<h2>証憑 Voucher references (${counts.vouchers}, not verified ${counts.vouchersNotVerified})</h2>${vouchers}`,
  );
}
