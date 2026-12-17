import { kw } from "../../rules.ts";
import { useKaisha, nowOf } from "../context.tsx";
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
        {[...moves].reverse().map((mv) => <SettingsRow key={mv["procedure/id"]} title={t("proc/move-row", { to: placeName(mv.to) })} detail={t("proc/move-row-detail", { date: mv["moved-on"] })} onClick={() => go({ screen: "procedure", procedure: mv["procedure/id"] })} />)}
      </div> : null}
      <button className="awai-button awai-button--text align-start" type="button" onClick={() => go({ screen: "move" })}>{t("proc/record-move")}</button>
    </>
  );
}

const refOf = (v: string) => { const [ns, name] = v.split("/"); return name ? kw(`${ns}/${name}`) : kw(v); };

export function MoveView() {
  const k = useKaisha();
  const { t, act, go } = k;
  const { placeName } = useHelpers();
  const from = k.s.company["company/address"];
  const country: string = from?.country ?? "jp";
  const options = (k.q("places", kw(country)) as { id: string; name: string }[]).filter((p) => p.id !== from?.subdivision);
  return (
    <form className="form" onSubmit={(e) => {
      const { v } = formValues(e);
      const id = `p-${nowOf()}`;
      void act({ type: "procedure/head-office-move", id, to: { country: kw(country), subdivision: refOf(v.to!) }, "moved-on": v["moved-on"]!, "address-confirmed?": v.confirmed === "yes" })
        .then((ok) => { if (ok) go({ screen: "procedure", procedure: id }); });
    }}>
      <Stat label={t("proc/from")} value={placeName(from)} />
      <div className="field-group">
        <Field label={t("proc/to")} unit="▾"><select name="to" required>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
        <Caption>{t("proc/to-note")}</Caption>
      </div>
      <Field label={t("proc/moved-on")}><input name="moved-on" type="date" required /></Field>
      <label className="check-row"><input type="checkbox" name="confirmed" value="yes" />{t("proc/confirm-address")}</label>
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
  const d = k.q("move-plan", k.nav.procedure ?? "", k.today);
  const mv = d.procedure, plan = d.plan;
  if (!mv || !plan) return null;
  if (plan.status === "candidates") {
    return (
      <>
        <div className="chips"><Chip tone="neutral">{t("proc/candidate")}</Chip>{plan.pack?.review !== "reviewed" ? <Chip tone="info">{t("app/review")}</Chip> : null}</div>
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
        {d["added?"] ? <Caption cls="text">{t("proc/deadline-added")}</Caption>
          : <Btn style="tonal" onClick={() => void act({ type: "registration/add", title: t("proc/move-row", { to: placeName(mv.to) }), "change-on": mv["moved-on"], kind: kw("head-office-move") })}>{t("proc/add-deadline")}</Btn>}
        <Caption>{t("proc/note")}</Caption>
      </>
    );
  }
  const rk = reasonKey(k, plan.reason);
  return (
    <>
      <Banner tone={plan.status === "blocked" ? "error" : "info"} title={t(`proc/reason-title-${rk}`)}>{t(`proc/reason-body-${rk}`, { review: plan["review-by"], code: plan.reason })}</Banner>
      {plan.reason === "representative-unconfirmed" ? <Btn style="tonal" onClick={() => go({ screen: "officers" })}>{t("proc/open-officers")}</Btn> : null}
      {plan.status !== "blocked" ? <Caption>{t("proc/stopped-note")}</Caption> : null}
    </>
  );
}
