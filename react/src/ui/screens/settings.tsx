import { useState, type FormEvent } from "react";
import { kw } from "../../rules.ts";
import type { EdnValue } from "../../edn.ts";
import { useKaisha, nowOf } from "../context.tsx";
import { useHelpers } from "../helpers.tsx";
import { Banner, Btn, Caption, Chip, Choice, Disclosure, Field, formValues, Section, Select, SettingsRow, Stat, useFormat } from "../kit.tsx";
import { PinPanel } from "./osdk-panel.tsx";

const intOrNull = (v: FormDataEntryValue | null | undefined): number | null => { if (v === null || v === undefined || v === "") return null; const n = parseInt(String(v), 10); return Number.isNaN(n) ? null : n; };

export function SettingsList() {
  const k = useKaisha();
  const { t, go, act, setLang, lang, openApproval } = k;
  const { yen } = useFormat();
  const { placeName } = useHelpers();
  const c = k.s.company;
  const sv = k.q("settings");
  const members = c["company/members"] as any[];
  const officers = c["company/officers"] as any[];
  const organs = c["company/board?"] && c["company/auditor?"] ? "company/organs-both" : c["company/board?"] ? "company/organs-board" : c["company/auditor?"] ? "company/organs-auditor" : "company/organs-none";
  const summary = t("company/summary", { form: t(`form/${c["company/form"]}`), public: t(c["company/public?"] ? "company/public-yes" : "company/public-no"), organs: t(organs), m: c["company/fy-end-month"] });
  const policy = (sv.policy as any[]).map((p) => (p["up-to"] ? t("settings/policy-up-to", { amount: yen(p["up-to"]), n: p.approvers }) : t("settings/policy-above", { n: p.approvers }))).join(" · ");
  return (
    <>
      <Section title={t("settings/acting-heading")}>
        <Field label={t("app/acting-as")} unit="▾">
          <select value={k.s.actor["actor/id"]} onChange={(e) => void act({ type: "session/as", member: e.target.value })}>
            {members.map((m) => <option key={m["member/id"]} value={m["member/id"]}>{m["member/name"]}</option>)}
          </select>
        </Field>
        <Caption>{t("settings/acting-note")}</Caption>
      </Section>
      <Section title={t("settings/display")}>
        <fieldset className="choice">
          <legend className="field__label">{t("settings/language")}</legend>
          <div className="segments">
            {([["ja", "日本語"], ["en", "English"]] as const).map(([l, label]) => <button key={l} className="segment" type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{label}</button>)}
          </div>
          <Caption>{t("settings/theme-note")}</Caption>
        </fieldset>
      </Section>
      <Section title={t("settings/company")}>
        <div className="settings-list">
          <SettingsRow title={t("settings/row-company")} detail={summary} onClick={() => go({ screen: "company" })} />
          <SettingsRow title={t("settings/row-articles")} detail={sv["kk?"] ? t("settings/summary-articles", { director: sv["director-years"], auditor: sv["auditor-years"], board: sv["board-notice-days"] }) : "—"} onClick={sv["kk?"] ? () => go({ screen: "articles" }) : undefined} />
          <SettingsRow title={t("settings/row-officers")} detail={t("settings/summary-officers", { n: officers.length, reps: sv.reps, ok: sv["reps-verified"] })} onClick={() => go({ screen: "officers" })} />
          <SettingsRow title={t("settings/row-members")} detail={t("settings/summary-members", { n: members.length, approvers: members.filter((m) => (m["member/permissions"] as string[]).includes("approve")).length })} onClick={() => go({ screen: "members" })} />
          <SettingsRow title={t("settings/row-policy")} detail={policy} />
        </div>
      </Section>
      <Section title={t("settings/procedures")}>
        <div className="settings-list">
          <SettingsRow title={t("identity/title")} detail={t("identity/row-detail")} onClick={() => go({ screen: "identity" })} />
          <SettingsRow title={t("settings/row-address")} detail={placeName(c["company/address"])} onClick={() => go({ screen: "address" })} />
        </div>
      </Section>
      <Section title={t("settings/law")}>
        <div className="chips"><Chip tone="info">{t("app/review")}</Chip></div>
        <Caption>{t("settings/law-detail", { n: sv.law.sources, date: sv.law["checked-on"], review: sv.law["review-by"] })}</Caption>
      </Section>
      <PinPanel />
      <Section title={t("settings/data")}>
        <Caption cls="text">{k.mode === "encrypted" ? t("app/saved-locally") : k.l("store/offline-body")}</Caption>
        <Btn style="primary" id="reset-demo-btn" destructive onClick={() => openApproval("data.reset-demo", { type: "data/reset-demo" }, "reset-demo-btn", () => go({ screen: null, vote: null, tab: "home" }))}>{t("reset/confirm")}</Btn>
      </Section>
    </>
  );
}

// ---------- live-validated company / articles forms (the rules validate; this only shapes the patch)

function companyPatch(fd: FormData): Record<string, EdnValue> {
  const corp = String(fd.get("corporate-number") ?? "").replace(/[\s-]/g, "");
  return {
    "company/name": String(fd.get("name") ?? "").trim(),
    "company/corporate-number": corp === "" ? null : corp,
    "company/form": kw(String(fd.get("form"))),
    "company/public?": fd.get("public") === "yes",
    "company/board?": fd.get("board") === "yes",
    "company/auditor?": fd.get("auditor") === "yes",
    "company/fy-end-month": intOrNull(fd.get("fy")),
    "company/agm-within-months": intOrNull(fd.get("agm")),
  };
}

function articlesPatch(arts: any, fd: FormData): Record<string, EdnValue> {
  const q: Record<string, EdnValue> = {};
  if (fd.get("ordinary") === "excluded") q.ordinary = kw("none");
  if (fd.get("officer") === "one-third") q.officer = [1, 3];
  if (arts?.quorum?.special) q.special = arts.quorum.special;
  const out: Record<string, EdnValue> = { ...(arts ?? {}) };
  const put = (key: string, v: number | null) => { if (v !== null) out[key] = v; else delete out[key]; };
  put("director-term-years", intOrNull(fd.get("director")));
  if (fd.get("auditor") !== null) put("auditor-term-years", intOrNull(fd.get("auditor")));
  if (fd.get("board") !== null) put("board-notice-days", intOrNull(fd.get("board")));
  if (fd.get("shareholder") !== null) put("shareholder-notice-days", intOrNull(fd.get("shareholder")));
  if (Object.keys(q).length) out.quorum = q; else delete out.quorum;
  return { "company/articles": out as EdnValue };
}

const PROBLEM_FIELD: Record<string, string> = {
  "director-term-out-of-range": "director", "auditor-term-out-of-range": "auditor", "notice-shortening-not-allowed": "shareholder",
  "board-notice-out-of-range": "board", "quorum-below-one-third": "officer-quorum", "missing-name": "name", "invalid-corporate-number": "corporate-number",
};

function LiveForm({ patchOf, children }: { patchOf: (fd: FormData) => Record<string, EdnValue>; children: (p: { problemFor: (f: string) => any }) => React.ReactNode }) {
  const k = useKaisha();
  const { t, act, go, q } = k;
  const { problemText } = useHelpers();
  const [errors, setErrors] = useState<any[]>([]);
  const check = (e: FormEvent<HTMLFormElement>) => {
    const problems = q("validate-company", patchOf(new FormData(e.currentTarget))) as any[];
    setErrors(problems.filter((p) => p.severity === "error"));
  };
  const problemFor = (f: string) => errors.find((p) => PROBLEM_FIELD[p.code] === f);
  return (
    <form className="form" onInput={check} onChange={check} onSubmit={(e) => { e.preventDefault(); void act({ type: "company/set", patch: patchOf(new FormData(e.currentTarget)) }).then((ok) => { if (ok) go({ screen: "settings" }); }); }}>
      <div>{errors.length ? <Banner tone="error" title={t("problem/title")}>{errors.map(problemText).join(" ")}</Banner> : null}</div>
      {children({ problemFor })}
      <button className="awai-button awai-button--primary" type="submit" disabled={errors.length > 0}>{t("common/save")}</button>
    </form>
  );
}
const ProblemSlot = ({ p, problemText }: { p: any; problemText: (p: any) => string }) => <p className="caption problem" aria-live="polite">{p ? `✕ ${problemText(p)}` : ""}</p>;

export function CompanyView() {
  const k = useKaisha();
  const { t } = k;
  const { problemText } = useHelpers();
  const c = k.s.company;
  const yn = (name: string, label: string, v: boolean) => <Choice name={name} label={label} options={[["yes", t("present")], ["no", t("absent")]]} selected={v ? "yes" : "no"} />;
  return (
    <LiveForm patchOf={companyPatch}>
      {({ problemFor }) => <>
        <Field label={t("company/name")}><input name="name" defaultValue={c["company/name"]} required /></Field>
        <ProblemSlot p={problemFor("name")} problemText={problemText} />
        <div className="field-group">
          <Field label={t("company/corporate-number")}><input name="corporate-number" inputMode="numeric" maxLength={13} autoComplete="off" defaultValue={c["company/corporate-number"] ?? ""} /></Field>
          <ProblemSlot p={problemFor("corporate-number")} problemText={problemText} />
          <Caption>{t("company/corporate-number-note")}</Caption>
        </div>
        <Choice name="form" label={t("company/form")} options={[["kk", t("form/kk")], ["godo", t("form/godo")]]} selected={c["company/form"]} note={t("company/form-note")} />
        <Choice name="public" label={t("company/public")} options={[["no", t("no")], ["yes", t("yes")]]} selected={c["company/public?"] ? "yes" : "no"} note={t("company/public-note")} />
        {yn("board", t("company/board"), !!c["company/board?"])}
        {yn("auditor", t("company/auditor"), !!c["company/auditor?"])}
        <Field label={t("company/fy-month")} unit="▾"><Select name="fy" value={String(c["company/fy-end-month"])} onChange={undefined} options={Array.from({ length: 12 }, (_, i): [string, string] => [String(i + 1), t("company/month", { m: i + 1 })])} /></Field>
        <div className="field-group">
          <Field label={t("company/agm")} unit="▾"><Select name="agm" value={String(c["company/agm-within-months"] ?? 3)} options={[1, 2, 3].map((m): [string, string] => [String(m), t("company/agm-option", { m })])} /></Field>
          <Caption>{t("company/agm-note")}</Caption>
        </div>
      </>}
    </LiveForm>
  );
}

export function ArticlesView() {
  const k = useKaisha();
  const { t } = k;
  const { problemText } = useHelpers();
  const c = k.s.company, arts = c["company/articles"] ?? {};
  const sv = k.q("settings");
  const fixed = c["company/public?"] || c["company/board?"];
  return (
    <LiveForm patchOf={(fd) => articlesPatch(arts, fd)}>
      {({ problemFor }) => <>
        <div className="field-group">
          <Field label={t("articles/director")} unit={t("unit/years")}><input name="director" type="number" min={1} max={10} step={1} inputMode="numeric" defaultValue={sv["director-years"]} /></Field>
          <ProblemSlot p={problemFor("director")} problemText={problemText} /><Caption>{t("articles/director-note")}</Caption>
        </div>
        {c["company/auditor?"] ? <div className="field-group">
          <Field label={t("articles/auditor")} unit={t("unit/years")}><input name="auditor" type="number" min={4} max={10} step={1} inputMode="numeric" defaultValue={sv["auditor-years"]} /></Field>
          <ProblemSlot p={problemFor("auditor")} problemText={problemText} /><Caption>{t("articles/auditor-note")}</Caption>
        </div> : null}
        <div className="field-group">
          {fixed ? <><Stat label={t("articles/shareholder-notice")} value={t("articles/shareholder-fixed", { days: sv["shareholder-notice-days"] })} /><Caption>{t("articles/shareholder-fixed-note")}</Caption></>
            : <><Field label={t("articles/shareholder-notice")} unit={t("unit/days")}><input name="shareholder" type="number" min={0} max={7} step={1} inputMode="numeric" defaultValue={arts["shareholder-notice-days"] ?? ""} /></Field>
              <ProblemSlot p={problemFor("shareholder")} problemText={problemText} /><Caption>{t("articles/shareholder-short-note")}</Caption></>}
        </div>
        {c["company/board?"] ? <div className="field-group">
          <Field label={t("articles/board-notice")} unit={t("unit/days")}><input name="board" type="number" min={1} max={7} step={1} inputMode="numeric" defaultValue={sv["board-notice-days"]} /></Field>
          <ProblemSlot p={problemFor("board")} problemText={problemText} /><Caption>{t("articles/board-notice-note")}</Caption>
        </div> : null}
        <Choice name="ordinary" label={t("articles/ordinary-quorum")} options={[["majority", t("articles/majority")], ["excluded", t("articles/excluded")]]} selected={arts.quorum?.ordinary === "none" ? "excluded" : "majority"} note={t("articles/ordinary-note")} />
        <div className="field-group">
          <Field label={t("articles/officer-quorum")} unit="▾"><Select name="officer" value={arts.quorum?.officer ? "one-third" : "majority"} options={[["majority", t("articles/majority")], ["one-third", t("articles/one-third")]]} /></Field>
          <ProblemSlot p={problemFor("officer-quorum")} problemText={problemText} /><Caption>{t("articles/officer-note")}</Caption>
        </div>
      </>}
    </LiveForm>
  );
}

export function OfficersView() {
  const k = useKaisha();
  const { t, act, openApproval } = k;
  const sv = k.q("settings");
  const data = k.q("officers");
  const rep = (data.officers as any[]).find((r) => r.representative);
  return (
    <>
      <div className="settings-list">
        {(data.officers as any[]).map((r) => <SettingsRow key={r.officer["officer/id"]} title={r.officer["officer/name"]}
          detail={t("officers/row", { role: (r.officer["officer/roles"] as string[]).map((x) => t(`role/${x}`)).join("・"), elected: r.officer["officer/elected-on"], expiry: r.term.status === "ok" ? t("officers/expiry", { date: r.term["latest-expiry"] }) : "" })} />)}
      </div>
      {rep && rep.representative.status === "unverified" ? <>
        <div className="chips"><Chip tone="warning">{t("officers/rep-unverified", { name: rep.officer["officer/name"] })}</Chip></div>
        <Btn style="tonal" id="officers-verify" onClick={() => openApproval("officer.verify", { type: "officer/verify", id: rep.officer["officer/id"] }, "officers-verify")}>{t("officer/verify")}</Btn>
      </> : null}
      <Caption>{t("officers/note")}</Caption>
      <Disclosure summary={t("officers/add")} summaryClass="awai-button awai-button--primary">
        <form className="form" onSubmit={(e) => { const { v } = formValues(e); void act({ type: "officer/add", officer: { "officer/id": `o-${nowOf()}`, "officer/name": v.name!.trim(), "officer/roles": [kw(v.role!)], "officer/elected-on": v.elected! } }); }}>
          <Field label={t("officers/name")}><input name="name" required /></Field>
          <Field label={t("officers/role")} unit="▾"><Select name="role" options={(sv.roles as string[]).map((r): [string, string] => [r, t(`role/${r}`)])} /></Field>
          <Field label={t("officers/elected")}><input name="elected" type="date" required /></Field>
          <Btn style="primary" type="submit">{t("common/add")}</Btn>
        </form>
      </Disclosure>
    </>
  );
}

function PermChecks({ selected, name = "perm" }: { selected: string[]; name?: string }) {
  const { t } = useKaisha();
  return <fieldset className="checks">{["approve", "post"].map((p) => <label key={p}><input type="checkbox" name={name} value={p} defaultChecked={selected.includes(p)} />{t(`perm/${p}`)}</label>)}</fieldset>;
}

export function MembersView() {
  const k = useKaisha();
  const { t, act, openApproval } = k;
  const members = k.s.company["company/members"] as any[];
  const permLabel = (perms: string[]) => (perms.length ? [...perms].sort().map((p) => t(`perm/${p}`)).join(" · ") : t("members/none"));
  return (
    <>
      <div className="settings-list">
        {members.map((m) => {
          const opener = `member-permissions-${m["member/id"]}`;
          return (
            <details className="settings-row-detail" key={m["member/id"]}>
              <summary className="settings-row"><span className="settings-row__text"><span className="settings-row__title">{m["member/name"]}</span><span className="settings-row__detail">{permLabel(m["member/permissions"])}</span></span><span className="icon icon--chevron" aria-hidden="true" /></summary>
              <form className="form" onSubmit={(e) => { const { fd } = formValues(e); openApproval("member.permissions.set", { type: "member/set-permissions", id: m["member/id"], permissions: fd.getAll("perm").map((p) => kw(String(p))) }, opener); }}>
                <PermChecks selected={m["member/permissions"]} />
                <Btn style="tonal" id={opener} type="submit">{t("common/save")}</Btn>
              </form>
            </details>
          );
        })}
      </div>
      <Caption>{t("members/note")}</Caption>
      <Disclosure summary={t("members/add")} summaryClass="awai-button awai-button--primary">
        <form className="form" onSubmit={(e) => { const { v, fd } = formValues(e); void act({ type: "member/add", member: { "member/id": `m-${nowOf()}`, "member/name": (v.name ?? "").trim(), "member/permissions": fd.getAll("perm").map((p) => kw(String(p))) } }); }}>
          <Field label={t("members/name")}><input name="name" required /></Field>
          <PermChecks selected={["post"]} />
          <Btn style="primary" type="submit">{t("common/add")}</Btn>
        </form>
      </Disclosure>
    </>
  );
}

export function AddressView() {
  const k = useKaisha();
  const { t, act, go } = k;
  const addr = k.s.company["company/address"];
  const places = k.q("places", kw("jp")) as { id: string; name: string }[];
  return (
    <form className="form" onSubmit={(e) => {
      const { v } = formValues(e);
      const [ns, name] = v.subdivision!.split("/");
      void act({ type: "company/address", address: { country: kw("jp"), subdivision: kw(`${ns}/${name}`) } }).then((ok) => { if (ok) go({ screen: "settings" }); });
    }}>
      <Stat label={t("address/country")} value={t("address/japan")} />
      <div className="field-group">
        <Field label={t("address/municipality")} unit="▾"><Select name="subdivision" value={addr?.subdivision} options={places.map((p): [string, string] => [p.id, p.name])} /></Field>
        <Caption>{t("address/note")}</Caption>
      </div>
      <Btn style="primary" type="submit">{t("common/save")}</Btn>
    </form>
  );
}

export function IdentityView() {
  const k = useKaisha();
  const { t } = k;
  const d = k.q("identity");
  const row = (s: any) => {
    const reqs = ((s.requirements ?? []) as string[]).map((r) => t(`req/${r}`)).filter((x) => x !== "");
    return <SettingsRow key={s.id} title={t(`service/${String(s.id).replace("/", "-")}`)} detail={[t(`identity/status-${s.status}`), ...reqs].join(" · ")} />;
  };
  return (
    <>
      <Banner tone="info" title={t("identity/no-mynumber-title")}>{t("identity/no-mynumber-body")}</Banner>
      <Section title={t("identity/japan")}><div className="settings-list">{(d.japan as any[]).map(row)}</div></Section>
      <Section title={t("identity/other")}><div className="settings-list">{(d.other as any[]).map(row)}</div></Section>
      <Caption>{t("identity/consent-note")}</Caption>
    </>
  );
}
