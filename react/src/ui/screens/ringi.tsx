import { useState } from "react";
import { kw } from "../../rules.ts";
import { useKaisha, nowOf } from "../context.tsx";
import { useHelpers } from "../helpers.tsx";
import { Banner, Btn, Caption, Card, Chip, Disclosure, Field, formValues, H2, Select, useFormat } from "../kit.tsx";

function StatusChip({ st }: { st: string }) {
  const { t } = useKaisha();
  return st === "approved" ? <Chip tone="up">{`✓ ${t("status/approved")}`}</Chip>
    : st === "rejected" ? <Chip tone="down">{`✕ ${t("status/rejected")}`}</Chip>
      : st === "awaiting-board" ? <Chip tone="info">{t("status/awaiting-board")}</Chip>
        : <Chip tone="neutral">{t(`status/${st}`)}</Chip>;
}

function RingiCard({ row }: { row: any }) {
  const k = useKaisha();
  const { t, act, openApproval } = k;
  const { yen } = useFormat();
  const { memberName, sourceLine } = useHelpers();
  const [boardRef, setBoardRef] = useState<string | undefined>(undefined);
  const r = row.ringi, st: string = row.status, route = row.route;
  const me: string = k.s.actor["actor/id"];
  const approvedBy = row["approved-by"] as string[];
  const cat = t(`category/${r["ringi/category"]}`);
  const opts = (row["board-items"] ?? []) as [string, string][];
  const rep = row.representative, signer = row.signer;
  return (
    <Card>
      <div className="card__head"><strong className="card__title">{r["ringi/title"]}</strong><StatusChip st={st} /></div>
      <p className="amount num">{yen(r["ringi/amount"])}</p>
      <Caption>{`${cat} · ${t("ringi/drafter", { name: memberName(r["ringi/drafter"]) + (me === r["ringi/drafter"] ? t("ringi/you") : "") })}`}</Caption>
      <Caption cls="text">{t("ringi/approvers", { have: approvedBy.length, need: route.approvers, names: approvedBy.length ? `（${approvedBy.map(memberName).join("・")}）` : "" })}</Caption>
      {route["board-resolution?"] ? (row["board-title"]
        ? <Caption cls="text">{t("ringi/board-linked", { title: row["board-title"] })}</Caption>
        : <div className="chips"><Chip tone="warning">{t("ringi/needs-board")}</Chip></div>) : null}
      {st === "draft" && me === r["ringi/drafter"] ? <Btn style="primary" onClick={() => void act({ type: "ringi/submit", id: r["ringi/id"] })}>{t("ringi/submit")}</Btn> : null}
      {st === "pending" ? <div className="actions">
        <Btn style="primary" id={`ringi-approve-${r["ringi/id"]}`} onClick={() => openApproval("ringi.decide", { type: "ringi/decide", id: r["ringi/id"], decision: kw("approve") }, `ringi-approve-${r["ringi/id"]}`)}>{t("ringi/approve")}</Btn>
        <Btn style="primary" destructive id={`ringi-reject-${r["ringi/id"]}`} onClick={() => openApproval("ringi.decide", { type: "ringi/decide", id: r["ringi/id"], decision: kw("reject") }, `ringi-reject-${r["ringi/id"]}`)}>{t("ringi/reject")}</Btn>
      </div> : null}
      {st === "awaiting-board" ? (opts.length
        ? <form className="form" onSubmit={(e) => { const { v } = formValues(e); const [mid, aid] = (v.ref ?? "").split("|"); void act({ type: "ringi/link-board", id: r["ringi/id"], meeting: mid!, agenda: aid! }); }}>
          <Field label={t("ringi/link-field", { category: cat })} unit="▾"><Select name="ref" options={opts} value={boardRef ?? opts[0]![0]} onChange={setBoardRef} /></Field>
          <Btn style="tonal" type="submit">{t("ringi/link")}</Btn>
        </form> : <Caption>{t("ringi/no-board-items")}</Caption>) : null}
      {st === "approved" && rep ? (signer?.status === "ok"
        ? <Caption cls="text">{t("ringi/signer-ok", { name: rep["officer/name"], date: rep["officer/authority-verified-on"] })}</Caption>
        : <>
          <Banner tone="warning" title={t("ringi/signer-unverified-title")}>{t("ringi/signer-unverified-body", { name: rep["officer/name"] })}</Banner>
          <Btn style="tonal" id={`ringi-verify-${r["ringi/id"]}`} onClick={() => openApproval("officer.verify", { type: "officer/verify", id: rep["officer/id"] }, `ringi-verify-${r["ringi/id"]}`)}>{t("officer/verify")}</Btn>
        </>) : null}
      {sourceLine(route.source)}
    </Card>
  );
}

export function RingiView() {
  const { t, act } = useKaisha();
  const k = useKaisha();
  const data = k.q("ringi");
  return (
    <>
      <H2>{t("ringi/heading")}</H2>
      {(data.items as any[]).map((row) => <RingiCard key={row.ringi["ringi/id"]} row={row} />)}
      <Disclosure summary={t("ringi/new")} summaryClass="awai-button awai-button--primary">
        <form className="form" onSubmit={(e) => {
          const { v } = formValues(e);
          void act({ type: "ringi/create", ringi: { "ringi/id": `r-${nowOf()}`, "ringi/title": v.title!, "ringi/amount": parseInt(v.amount!, 10), "ringi/category": kw(v.category!) } });
        }}>
          <Field label={t("ringi/title")}><input name="title" required /></Field>
          <Field label={t("ringi/amount")} unit="円"><input name="amount" type="number" min={0} step={1} required inputMode="numeric" /></Field>
          <Field label={t("ringi/category")} unit="▾"><Select name="category" options={["ordinary", "important-asset", "large-borrowing", "important-employee", "branch"].map((c): [string, string] => [c, t(`category/${c}`)])} /></Field>
          <Btn style="primary" type="submit">{t("common/add")}</Btn>
        </form>
      </Disclosure>
    </>
  );
}
