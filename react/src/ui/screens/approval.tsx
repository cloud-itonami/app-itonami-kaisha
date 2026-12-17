import { useEffect, useRef, type ReactNode } from "react";
import { kw } from "../../rules.ts";
import { useKaisha, type Event } from "../context.tsx";
import { Btn, Caption, Chip, Field } from "../kit.tsx";

/** The confirmation card shell (role=alertdialog). The content of an operation's card comes from the rules. */
export function CardDialog(p: {
  titleId: string; title: string; irreversible?: boolean; humanOnly?: boolean; effects: ReactNode[]; evidence?: { label: string; value: string; placeholder: string; note: string; onChange(v: string): void };
  reason?: string | null; allowed: boolean; destructive?: boolean; confirmLabel: string; onConfirm(): void; onCancel(): void;
}) {
  const { t } = useKaisha();
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { cancelRef.current?.focus(); }, []); // first focus on the non-destructive button
  return (
    <div className="scrim" onKeyDown={(e) => { if (e.key === "Escape") p.onCancel(); }}>
      <div className="dialog" role="alertdialog" aria-modal="true" tabIndex={-1} aria-labelledby="approval-title" aria-describedby="approval-desc">
        <h2 id="approval-title">{p.title}</h2>
        <div id="approval-desc" className="approval-dialog__content">
          <div className="chips">
            {p.irreversible ? <Chip tone="warning">{t("approval/irreversible")}</Chip> : null}
            {p.humanOnly ? <Chip tone="neutral">{t("approval/human-only")}</Chip> : null}
          </div>
          <ul className="approval-effects" data-approval-effects="true">{p.effects.map((e, i) => <li key={i}>{e}</li>)}</ul>
          {p.evidence ? <div className="field-group">
            <Field label={p.evidence.label}><textarea name="evidence" rows={3} required placeholder={p.evidence.placeholder} value={p.evidence.value} onChange={(e) => p.evidence!.onChange(e.target.value)} /></Field>
            <Caption>{p.evidence.note}</Caption>
          </div> : null}
          <div data-approval-reason="true">{p.reason ? <Caption cls="problem">{p.reason}</Caption> : null}</div>
        </div>
        <div className="dialog__actions">
          <button ref={cancelRef} className="awai-button awai-button--text" data-approval-cancel="true" type="button" onClick={p.onCancel}>{t("common/cancel")}</button>
          <button className="awai-button awai-button--primary" data-approval-confirm="true" data-destructive={p.destructive ? "true" : undefined} disabled={!p.allowed} type="button" onClick={p.onConfirm}>{p.confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

const withType = (ev: Event) => ({ ...ev, type: kw(ev.type) });

/** The card for the operations the rules already describe (kaisha.approval/preview). */
export function ApprovalDialog() {
  const k = useKaisha();
  const { t, approval, closeApproval, act, error } = k;
  if (!approval) return null;
  const { op, ev, evidence, openerId, onSuccess } = approval;
  const needsEvidence = op === "officer.verify";
  const args = needsEvidence ? { ...withType(ev), evidence } : withType(ev);
  const preview = k.q("approval-preview", kw(op), args, kw(k.lang));
  const normalized: string = preview.op;
  const cancel = () => {
    closeApproval();
    const opener = document.getElementById(openerId);
    (opener?.closest("details") as HTMLDetailsElement | null)?.setAttribute("open", "");
    opener?.focus();
  };
  const reason = error?.code === "storage-save-failed" ? `${k.l("store/save-failed")} ${error.store ? k.l(`store/${error.store}`) : ""}`.trim()
    : error ? (k.has(`error/${error.code}`) ? t(`error/${error.code}`) : t("error/generic", { code: error.code }))
    : !preview["allowed?"] && preview.reason ? t(`approval/reason-${preview.reason}`) : null;
  return (
    <CardDialog
      titleId="approval-title" title={t(`approval/title-${normalized}`)} irreversible humanOnly
      effects={(preview.effects as string[])}
      evidence={needsEvidence ? { label: t("approval/evidence-label"), value: evidence, placeholder: t("approval/evidence-placeholder"), note: t("approval/evidence-note"), onChange: k.setEvidence } : undefined}
      reason={reason} allowed={!!preview["allowed?"]}
      destructive={ev.decision !== undefined && (ev.decision as { name?: string }).name === "reject" || normalized === "data.reset-demo"}
      confirmLabel={t("approval/confirm")} onCancel={cancel}
      onConfirm={() => { void act(needsEvidence ? { ...ev, evidence } : ev).then((ok) => { if (ok) { closeApproval(); onSuccess?.(); } }); }}
    />
  );
}
