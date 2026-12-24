import { kw } from "../../rules.ts";
import { useKaisha, nowOf, type MoveDraft } from "../context.tsx";
import { useHelpers } from "../helpers.tsx";
import { Banner, Btn, Caption, Card, Chip, Field, formValues, H2, SettingsRow, Stat } from "../kit.tsx";

export function ProceduresSection() {
  const k = useKaisha();
  const { t, go } = k;
  const { placeName } = useHelpers();
  const moves = (k.s.procedures ?? []) as any[];
  return (
    <>
      <H2>{t("proc/heading")}</H2>
      {moves.length ? <div className="settings-list">
        {[...moves].reverse().map((mv) => <SettingsRow key={mv["procedure/id"]} title={t("proc/move-row", { to: placeName(mv.to) })} detail={t("proc/move-row-detail", { date: mv["moved-on"] })} onClick={() => go({ screen: "procedure", procedure: mv["procedure/id"], move: null })} />)}
      </div> : null}
      <button className="awai-button awai-button--text align-start" type="button" onClick={() => go({ screen: "move", move: null })}>{t("proc/record-move")}</button>
    </>
  );
}

const refOf = (v: string) => { const [ns, name] = v.split("/"); return name ? kw(`${ns}/${name}`) : kw(v); };

const moveArgs = (d: MoveDraft) => ({ to: { country: kw(d.country), subdivision: refOf(d.to) }, "moved-on": d.movedOn, "address-confirmed?": d.confirmed });

/** The form only computes candidates. It changes no state; recording is the button on the candidates screen. */
export function MoveView() {
  const k = useKaisha();
  const { t, go, nav } = k;
  const { placeName } = useHelpers();
  const from = k.s.company["company/address"];
  const country: string = from?.country ?? "jp";
  const options = (k.q("places", kw(country)) as { id: string; name: string }[]).filter((p) => p.id !== from?.subdivision);
  return (
    <form className="form" onSubmit={(e) => {
      const { v } = formValues(e);
      go({ screen: "procedure", procedure: null, move: { country, to: v.to!, movedOn: v["moved-on"]!, confirmed: v.confirmed === "yes" } });
    }}>
      <Stat label={t("proc/from")} value={placeName(from)} />
      <div className="field-group">
        <Field label={t("proc/to")} unit="▾"><select name="to" required defaultValue={nav.move?.to}>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
        <Caption>{t("proc/to-note")}</Caption>
      </div>
      <Field label={t("proc/moved-on")}><input name="moved-on" type="date" required defaultValue={nav.move?.movedOn} /></Field>
      <label className="check-row"><input type="checkbox" name="confirmed" value="yes" defaultChecked={nav.move?.confirmed} />{t("proc/confirm-address")}</label>
      <Btn style="primary" type="submit">{t("proc/plan")}</Btn>
      <Caption>{t("proc/move-note")}</Caption>
    </form>
  );
}

const reasonKey = (k: ReturnType<typeof useKaisha>, reason: string): string =>
  ["unknown-subdivision", "subdivision-required", "unsupported-jurisdiction", "jurisdiction-missing"].includes(reason) ? "not-in-pack"
    : k.has(`proc/reason-title-${reason}`) ? reason : "other";

export function ProcedureView() {
  const k = useKaisha();
  const { t, act, go } = k;
  const { placeName } = useHelpers();
  const draft = k.nav.procedure ? null : k.nav.move;
  const d = draft ? k.q("move-preview", moveArgs(draft), k.today) : k.q("move-plan", k.nav.procedure ?? "", k.today);
  const mv = d.procedure, plan = d.plan;
  const back = draft ? <Btn style="text" id="move-edit" onClick={() => go({ screen: "move" })}>{t("proc/edit-input")}</Btn> : null;
  if (d.error) return <><Banner tone="error" title={k.has(`error/${d.error}`) ? t(`error/${d.error}`) : t("error/generic", { code: d.error })} />{back}</>;
  if (!plan) return null;
  const chips = <Chip tone={draft ? "warning" : "neutral"}>{t(draft ? "proc/not-recorded" : "proc/recorded")}</Chip>;
  const record = draft ? (
    <>
      <Btn style="primary" id="move-record" onClick={() => {
        const id = `p-${nowOf()}`;
        void act({ type: "procedure/head-office-move", id, ...moveArgs(draft) }).then((ok) => { if (ok) go({ procedure: id, move: null }); });
      }}>{t("proc/record")}</Btn>
      <Caption>{t("proc/record-note")}</Caption>
      {back}
    </>
  ) : null;
  if (plan.status === "candidates") {
    return (
      <>
        <div className="chips" data-plan-status="candidates">{chips}<Chip tone="neutral">{t("proc/candidate")}</Chip>{plan.pack?.review !== "reviewed" ? <Chip tone="info">{t("app/review")}</Chip> : null}</div>
        {(plan.candidates as any[]).map((cand, i) => {
          const dl = cand.deadline, st = cand["submit-to"];
          const reg = st?.["registry-office-for"];
          return (
            <Card key={i}>
              <strong className="card__title">{cand["procedure/title"]}</strong>
              <div className="stats-row">
                <Stat label={t("proc/due")} value={dl?.kind === "within-days" ? t("proc/due-value", { date: dl.due }) : dl?.kind === "before" ? t("proc/before", { date: dl["due-before"] }) : "—"} />
                {dl?.kind === "within-days" ? <Stat label={t("proc/count")} value={t("proc/within-days", { days: dl.days })} /> : null}
              </div>
              {reg ? <Caption cls="text">{t("proc/submit-to-registry", { name: placeName({ country: "jp", subdivision: reg }) })}</Caption>
                : st && typeof st === "object" ? <Caption cls="text">{t("proc/submit-to", { name: st.name ?? "—" })}</Caption> : null}
              {(cand.sources as any[] ?? []).map((src, j) => <Caption key={j}>{t("common/source-inline", { law: String(src.title).split("（")[0] })}</Caption>)}
              {(cand.unknowns as string[] ?? []).length ? <div className="chips">{(cand.unknowns as string[]).map((u) => <Chip key={u} tone="warning">{k.has(`proc/unknown-${u}`) ? t(`proc/unknown-${u}`) : u}</Chip>)}</div> : null}
            </Card>
          );
        })}
        {plan["submission-proposal"] === "withheld-unreviewed-pack" ? <Banner tone="info" title={t("proc/withheld-title")}>{t("proc/withheld-body")}</Banner> : null}
        <Card>
          <div className="card__head"><strong>{t("proc/efiling")}</strong><Chip tone="neutral">{t("proc/preparing")}</Chip></div>
          <Caption>{t("proc/efiling-body")}</Caption>
          <button className="awai-button awai-button--text align-start" type="button" onClick={() => go({ screen: "identity" })}>{t("identity/open")}</button>
        </Card>
        {record ? record : d["added?"] ? <Caption cls="text">{t("proc/deadline-added")}</Caption>
          : <Btn style="tonal" onClick={() => void act({ type: "registration/add", title: t("proc/move-row", { to: placeName(mv.to) }), "change-on": mv["moved-on"], kind: kw("head-office-move") })}>{t("proc/add-deadline")}</Btn>}
        <Caption>{t("proc/note")}</Caption>
      </>
    );
  }
  const rk = reasonKey(k, plan.reason);
  const blocked = plan.status === "blocked"; // blocked: a person can clear it. undetermined: outside the rules, no conclusion.
  return (
    <>
      <div className="chips" data-plan-status={plan.status}>{chips}<Chip tone={blocked ? "warning" : "info"}>{t(blocked ? "proc/status-blocked" : "proc/status-undetermined")}</Chip></div>
      <Banner tone={blocked ? "error" : "info"} title={t(`proc/reason-title-${rk}`)}>{t(`proc/reason-body-${rk}`, { review: plan["review-by"], code: plan.reason })}</Banner>
      {plan.reason === "representative-unconfirmed" ? <Btn style="tonal" onClick={() => go({ screen: "officers" })}>{t("proc/open-officers")}</Btn> : null}
      {!blocked ? <Caption>{t("proc/stopped-note")}</Caption> : null}
      {record}
    </>
  );
}
