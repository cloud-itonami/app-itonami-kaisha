import { useKaisha } from "../context.tsx";
import { useHelpers } from "../helpers.tsx";
import { Btn, Caption, Card, Chip, Disclosure, Field, formValues, H2 } from "../kit.tsx";
import { ProceduresSection } from "./procedures.tsx";

function DeadlineRow({ d }: { d: any }) {
  const { t } = useKaisha();
  const { sourceLine } = useHelpers();
  const params = d.params?.step ? { ...d.params, step: t(`step/${d.params.step}`) } : d.params;
  return (
    <li className="deadline">
      <div className="deadline__date">
        <strong className="num">{d.date}</strong>
        {d.overdue ? <Chip tone="warning">{t("home/overdue")}</Chip> : d.estimated ? <Chip tone="neutral">{t("home/estimated")}</Chip> : null}
      </div>
      <div className="deadline__body"><span className="deadline__title">{t(`deadline/${d.kind}`, params)}</span>{sourceLine(d.source)}</div>
    </li>
  );
}

export function OfficerCard({ row, idPrefix }: { row: any; idPrefix: string }) {
  const { t, openApproval } = useKaisha();
  const o = row.officer;
  const rep = row.representative;
  return (
    <Card>
      <strong className="card__title">{o["officer/name"]}</strong>
      <Caption>{t("officer/term", { role: (o["officer/roles"] as string[]).map((r) => t(`role/${r}`)).join("・"), years: row["term-years"], elected: o["officer/elected-on"] })}</Caption>
      {row.term.status === "ok" ? <Caption>{t("officer/expiry", { date: row.term["latest-expiry"] })}</Caption> : null}
      {rep ? (rep.status === "ok"
        ? <Caption>{t("officer/representative-ok", { date: o["officer/authority-verified-on"] })}</Caption>
        : <>
            <div className="chips"><Chip tone="warning">{t("officer/representative-unverified")}</Chip></div>
            <Btn style="tonal" id={`${idPrefix}-${o["officer/id"]}`} onClick={() => openApproval("officer.verify", { type: "officer/verify", id: o["officer/id"] }, `${idPrefix}-${o["officer/id"]}`)}>{t("officer/verify")}</Btn>
          </>) : null}
    </Card>
  );
}

export function HomeView() {
  const k = useKaisha();
  const { t, act } = k;
  const h = k.q("home", k.today);
  const items = h.items as any[];
  return (
    <>
      <div className="chips">
        {h.fixture ? <Chip tone="warning">{t("app/fixture")}</Chip> : null}
        {!h["reviewed?"] ? <Chip tone="info">{t("app/review")}</Chip> : null}
      </div>
      <H2>{t("home/heading")}</H2>
      {items.length ? <ul className="deadlines">{items.map((d, i) => <DeadlineRow key={i} d={d} />)}</ul>
        : <Card><strong>{t("home/empty")}</strong><Caption>{t("home/hint-empty")}</Caption></Card>}
      <Disclosure summary={`＋ ${t("home/registration-add")}`}>
        <form className="form" onSubmit={(e) => { const { v } = formValues(e); void act({ type: "registration/add", title: v.title!, "change-on": v.on! }); }}>
          <Field label={t("home/registration-title")}><input name="title" required /></Field>
          <Field label={t("home/registration-on")}><input name="on" type="date" required /></Field>
          <Btn style="primary" type="submit">{t("common/add")}</Btn>
        </form>
      </Disclosure>
      <ProceduresSection />
      <H2>{t("home/officers")}</H2>
      {(h.officers as any[]).map((row) => <OfficerCard key={row.officer["officer/id"]} row={row} idPrefix="home-verify" />)}
    </>
  );
}
