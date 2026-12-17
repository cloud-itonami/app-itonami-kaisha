import { useState } from "react";
import { kw } from "../../rules.ts";
import { useKaisha, nowOf } from "../context.tsx";
import { useHelpers } from "../helpers.tsx";
import { Banner, Btn, Caption, Card, Chip, Disclosure, Field, formValues, H2, Select, Stat, useFormat } from "../kit.tsx";
import { lawTitle } from "../../rules.ts";

function ResultChip({ m, a, chip }: { m: any; a: any; chip: any }) {
  const { t } = useKaisha();
  const { num } = useFormat();
  const r = a["agenda/result"];
  const passed = r.status === "passed";
  const params = { mark: passed ? "✓" : "✕", result: t(`result/${r.status}`) };
  const board = m["meeting/body"] === "board";
  return (
    <Chip tone={passed ? "up" : "down"}>
      {board ? t("meetings/result-board", { ...params, for: chip.for, present: chip.present, eligible: chip.eligible })
        : t("meetings/result-shareholders", { ...params, for: num(chip.for), present: num(chip.present), total: num(chip.total) })}
    </Chip>
  );
}

function MeetingCard({ row }: { row: any }) {
  const k = useKaisha();
  const { t, act, go } = k;
  const { matterLabel } = useHelpers();
  const m = row.meeting, n = row.notice, ret = row.retention;
  const lawId: string | undefined = n.source;
  return (
    <Card>
      {n.status === "blocked" ? <Banner tone="error" title={t("meetings/late-title")}>{t("meetings/late-body", { date: n["latest-send-date"], law: lawTitle(lawId!) })}</Banner> : null}
      <strong className="card__title">{m["meeting/title"]}</strong>
      <Caption>{`${t(`body/${m["meeting/body"]}`)} · ${m["meeting/date"]}`}</Caption>
      {n.status === "pending" ? <>
        <div className="chips"><Chip tone="warning">{t("meetings/notice-pending", { date: n["latest-send-date"], days: n["required-days"] })}</Chip></div>
        <Btn style="tonal" onClick={() => void act({ type: "meeting/notice-sent", id: m["meeting/id"] })}>{t("meetings/notice-sent")}</Btn>
      </> : n.status === "ok" ? <Caption cls="text">{n.waived ? t("meetings/notice-waived") : t("meetings/notice-sent-on", { date: m["meeting/notice-sent-on"], law: lawTitle(lawId!) })}</Caption>
        : n.status === "blocked" ? <>
          <div className="chips"><Chip tone="warning">{t("meetings/notice-chip-late", { sent: m["meeting/notice-sent-on"], date: n["latest-send-date"] })}</Chip></div>
          <Caption>{t("meetings/late-note")}</Caption></> : null}
      {(row.agendas as any[]).map((ar) => {
        const a = ar.agenda;
        return (
          <div className="agenda" key={a["agenda/id"]}>
            <strong>{a["agenda/title"]}</strong>
            <Caption>{matterLabel(m["meeting/body"], a["agenda/matter"])}</Caption>
            {a["agenda/result"] ? <div className="chips"><ResultChip m={m} a={a} chip={ar.chip} /></div>
              : n.status === "ok" ? <Btn style="tonal" onClick={() => go({ vote: { meeting: m["meeting/id"], agenda: a["agenda/id"] } })}>{t("meetings/record")}</Btn>
                : n.status === "pending" ? <Caption>{t("meetings/vote-after-notice")}</Caption> : null}
          </div>
        );
      })}
      {ret ? <Caption>{`${t("meetings/retention", { date: ret.until })}（${lawTitle(ret.source)}）`}</Caption> : null}
    </Card>
  );
}

export function MeetingsView() {
  const k = useKaisha();
  const { t, act } = k;
  const { matterLabel } = useHelpers();
  const data = k.q("meetings");
  const settings = k.q("settings");
  const board = !!k.s.company["company/board?"];
  const matterOptions: [string, string][] = [
    ...(settings.matters.shareholders as string[]).map((x): [string, string] => [x, matterLabel("shareholders", x)]),
    ...(board ? (settings.matters.board as string[]).map((x): [string, string] => [x, matterLabel("board", x)]) : []),
  ];
  return (
    <>
      <H2>{t("meetings/heading")}</H2>
      {(data.meetings as any[]).map((row) => <MeetingCard key={row.meeting["meeting/id"]} row={row} />)}
      <Disclosure summary={`＋ ${t("meetings/add")}`}>
        <form className="form" onSubmit={(e) => {
          const { v } = formValues(e);
          void act({ type: "meeting/add", meeting: {
            "meeting/id": `m-${nowOf()}`, "meeting/body": kw(v.body!), "meeting/title": v.title!, "meeting/date": v.date!,
            "meeting/agenda": [{ "agenda/id": "a1", "agenda/title": v.agenda!, "agenda/matter": kw(v.matter!) }],
          } });
        }}>
          <Field label={t("meetings/body")}><Select name="body" options={[["shareholders", t("body/shareholders")], ...(board ? [["board", t("body/board")] as [string, string]] : [])]} /></Field>
          <Field label={t("meetings/title")}><input name="title" required /></Field>
          <Field label={t("meetings/date")}><input name="date" type="date" required /></Field>
          <Field label={t("meetings/agenda-title")}><input name="agenda" required /></Field>
          <Field label={t("meetings/matter")}><Select name="matter" options={matterOptions} /></Field>
          <Btn style="primary" type="submit">{t("common/add")}</Btn>
        </form>
      </Disclosure>
    </>
  );
}

const parseCount = (s: string | undefined): number | null => { const n = parseInt(s ?? "", 10); return Number.isNaN(n) ? null : n; };

export function VoteView() {
  const k = useKaisha();
  const { t, nav, openApproval, go } = k;
  const { num } = useFormat();
  const { memberName } = useHelpers();
  const [vals, setVals] = useState<{ total?: string; present: string[]; for: string[]; interested: string[]; rp?: string; rf?: string }>({ present: [], for: [], interested: [] });
  const v = nav.vote!;
  const view = k.q("vote", v.meeting, v.agenda);
  if (!view) return null;
  const m = view.meeting, a = view.agenda, board = view["board?"];
  const n = view.notice;
  if (view["undetermined?"]) return <><Banner tone="info" title={t("vote/undetermined-title")}>{t("vote/undetermined-body")}</Banner><Caption>{t("vote/disclaimer", { law: lawTitle("kaisha/a309") })}</Caption></>;

  const matter = a["agenda/matter"] as string;
  const ruleLabel = (resolution: string, which: "quorum" | "pass") => (which === "quorum" ? t("vote/rule-majority") : resolution === "special" ? t("vote/rule-two-thirds") : t("vote/rule-majority"));
  let stats: React.ReactNode, chip: React.ReactNode, failed: boolean;
  if (board) {
    const p = k.q("preview-board", vals.present, vals.for, vals.interested);
    const th = p.thresholds, r = p.result;
    const eligiblePresent = new Set(vals.present.filter((x) => !vals.interested.includes(x))).size;
    stats = <>
      <Stat label={t("vote/eligible")} value={t("common/people", { n: th.eligible })} />
      <Stat label={t("vote/quorum", { rule: t("vote/rule-majority") })} value={t("vote/at-least-people", { n: th["min-present"] })} />
      <Stat label={t("vote/pass", { rule: t("vote/rule-majority") })} value={th["min-for"] ? t("vote/at-least-people", { n: th["min-for"] }) : "—"} />
    </>;
    chip = !r ? <Chip tone="neutral">{t("vote/preview-empty")}</Chip>
      : r.status === "passed" ? <Chip tone="up">{t("vote/preview-pass")}</Chip>
        : r.reason === "quorum-not-met" ? <Chip tone="down">{t("vote/preview-quorum", { present: eligiblePresent, need: th["min-present"] })}</Chip>
          : <Chip tone="down">{t("vote/preview-votes", { for: vals.for.filter((x) => !vals.interested.includes(x)).length, need: th["min-for"] })}</Chip>;
    failed = !!p["failed?"];
  } else {
    const total = parseCount(vals.total), present = parseCount(vals.rp), forN = parseCount(vals.rf);
    const p = k.q("preview-shareholders", kw(matter), total, present, forN);
    const th = p.thresholds, r = p.result;
    stats = <>
      <Stat label={t("vote/quorum", { rule: ruleLabel(th.resolution, "quorum") })} value={th["min-present"] ? t("vote/at-least", { n: num(th["min-present"]) }) : "—"} />
      <Stat label={t("vote/pass", { rule: ruleLabel(th.resolution, "pass") })} value={th["min-for"] ? t("vote/at-least", { n: num(th["min-for"]) }) : "—"} />
    </>;
    chip = !r ? <Chip tone="neutral">{t("vote/preview-empty")}</Chip>
      : r.status === "blocked" ? <Chip tone="warning">{t("vote/preview-invalid")}</Chip>
        : r.status === "passed" ? <Chip tone="up">{t("vote/preview-pass")}</Chip>
          : r.reason === "quorum-not-met" ? <Chip tone="down">{t("vote/preview-quorum", { present: num(present ?? 0), need: num(th["min-present"]) })}</Chip>
            : <Chip tone="down">{t("vote/preview-votes", { for: num(forN ?? 0), need: num(th["min-for"]) })}</Chip>;
    failed = !!p["failed?"];
  }
  const toggle = (key: "present" | "for" | "interested", id: string, on: boolean) =>
    setVals((s) => ({ ...s, [key]: on ? [...s[key], id] : s[key].filter((x) => x !== id) }));
  return (
    <>
      <div className="chips"><Chip tone="up">{n.waived ? t("meetings/notice-waived") : t("meetings/notice-chip-ok", { date: m["meeting/notice-sent-on"] })}</Chip></div>
      <form className="form" onSubmit={(e) => {
        e.preventDefault();
        openApproval("meeting.vote", { type: "meeting/vote", id: v.meeting, agenda: v.agenda, vote: board
          ? { present: new Set(vals.present), for: new Set(vals.for), interested: new Set(vals.interested) }
          : { "rights-total": parseCount(vals.total), "rights-present": parseCount(vals.rp), "rights-for": parseCount(vals.rf) } },
          "meeting-record-vote", () => go({ vote: null, tab: "meetings" }));
      }}>
        {board
          ? (["present", "for", "interested"] as const).map((key) => (
            <fieldset className="checks" key={key}><legend>{t(`meetings/${key}`)}</legend>
              {(view.directors as string[]).map((d) => <label key={d}><input type="checkbox" name={key} value={d} checked={vals[key].includes(d)} onChange={(e) => toggle(key, d, e.target.checked)} />{memberName(d)}</label>)}
            </fieldset>))
          : ([["total", "meetings/rights-total", "total"], ["rp", "meetings/rights-present", "present"], ["rf", "meetings/rights-for", "for"]] as const).map(([stateKey, label, name]) => (
            <Field key={name} label={t(label)} unit={t("common/unit-votes")}>
              <input name={name} type="number" min={0} step={1} required inputMode="numeric" value={vals[stateKey] ?? ""} onChange={(e) => setVals((s) => ({ ...s, [stateKey]: e.target.value }))} />
            </Field>))}
        <div className="stats-row" data-stats="true">{stats}</div>
        <div className="chips" data-preview="true">{chip}</div>
        <Caption>{t("vote/disclaimer", { law: lawTitle(view["law-id"]) })}</Caption>
        <button className="awai-button awai-button--primary" type="submit" data-submit="true" id="meeting-record-vote">{failed ? t("meetings/record-failed") : t("meetings/record")}</button>
      </form>
    </>
  );
}
