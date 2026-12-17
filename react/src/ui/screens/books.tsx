import { useState } from "react";
import { kw } from "../../rules.ts";
import { useKaisha } from "../context.tsx";
import { useHelpers } from "../helpers.tsx";
import { Banner, Btn, Caption, Card, Chip, Disclosure, Field, formValues, H2, Select, Stat, useFormat } from "../kit.tsx";
import { MirrorPanel } from "./osdk-panel.tsx";

function ImportForm() {
  const { t, act } = useKaisha();
  return (
    <form className="form" onSubmit={(e) => { const { v } = formValues(e); void act({ type: "books/import", csv: v.csv! }); }}>
      <Caption>{t("books/import-hint")}</Caption>
      <textarea name="csv" rows={8} required spellCheck={false} />
      <Btn style="primary" type="submit">{t("books/import")}</Btn>
    </form>
  );
}

export function BooksView() {
  const k = useKaisha();
  const { t, openApproval } = k;
  const { yen } = useFormat();
  const { memberName } = useHelpers();
  const [ref, setRef] = useState<string | undefined>(undefined);
  const b = k.q("books", k.today);
  const sm = b.summary, rows = b["rows-count"] as number;
  const history = Object.fromEntries((b.history as any[]).map((h) => [h.step, h]));
  const nxt = b.next as any;
  const resolutions = (b.resolutions ?? []) as [string, string][];
  const needsRes = nxt && ["board-approved", "agm-approved"].includes(nxt.step);
  const rest = sm.liabilities + sm.equity + sm["net-income"];
  const stepDetail = (h: any) => {
    const title = h["resolution-id"] ? (k.s.meetings as any[]).find((m) => m["meeting/id"] === String(h["resolution-id"]).split("/")[0])?.["meeting/title"] : null;
    return [h.on, memberName(h.actor), title].filter(Boolean).join(" · ");
  };
  return (
    <>
      <H2>{t("books/heading-fy", { fy: b.fy ?? "—" })}</H2>
      {rows > 0 && !sm["balanced?"] ? <Banner tone="error" title={t("error/unbalanced-trial-balance")}>{t("books/unbalanced-body", { assets: yen(sm.assets), rest: yen(rest) })}</Banner> : null}
      {rows > 0 ? <Card>
        <div className="stats-grid">
          {([["books/assets", sm.assets], ["books/liabilities", sm.liabilities], ["books/equity", sm.equity], ["books/revenue", sm.revenue], ["books/expenses", sm.expenses], ["books/net-income", sm["net-income"]]] as const)
            .map(([key, val]) => <Stat key={key} label={t(key)} value={yen(val)} />)}
        </div>
        <div className="chips">{sm["balanced?"] ? <Chip tone="up">{`✓ ${t("books/balanced")}`}</Chip> : <Chip tone="down">{t("books/difference", { amount: yen(sm.assets - rest) })}</Chip>}</div>
        {b["imported-on"] ? <Caption>{t("books/imported", { date: b["imported-on"] })}</Caption> : null}
      </Card> : <Card><strong>{t("books/import")}</strong><ImportForm /></Card>}
      {rows > 0 ? <Card><ol className="steps">
        {(b.steps as any[]).map(({ step }) => {
          const done = history[step];
          return <li key={step} className={`step${done ? " step--done" : ""}`}>
            <span className="step__mark" aria-hidden="true">{done ? "✓" : "○"}</span>
            <span className="step__text"><span className="step__label">{t(`step/${step}`)}</span><span className="step__detail">{done ? stepDetail(done) : t(`books/hint-${step}`)}</span></span>
          </li>;
        })}
      </ol></Card> : null}
      {rows > 0 && nxt ? <form className="form" onSubmit={(e) => {
        const { v } = formValues(e);
        const [mid, aid] = (v.ref ?? "").split("|");
        openApproval("books.advance", { type: "books/advance", step: kw(nxt.step), ...(mid ? { meeting: mid, agenda: aid! } : {}) }, "books-advance");
      }}>
        {needsRes ? <Field label={t("books/resolution")} unit="▾"><Select name="ref" options={resolutions} value={ref ?? resolutions[0]?.[0]} onChange={setRef} /></Field> : null}
        <Btn style="primary" id="books-advance" type="submit" disabled={!sm["balanced?"]}>{t("books/advance", { step: t(`step/${nxt.step}`) })}</Btn>
      </form> : rows > 0 ? <Caption cls="text">{t("books/done")}</Caption> : null}
      {rows > 0 && (b.history as any[]).length === 0 ? <Disclosure summary={t("books/reimport")} summaryClass="awai-button awai-button--tonal" open={!sm["balanced?"]}><ImportForm /></Disclosure> : null}
      <MirrorPanel />
    </>
  );
}
