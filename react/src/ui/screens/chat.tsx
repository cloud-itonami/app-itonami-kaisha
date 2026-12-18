import { useEffect } from "react";
import { useKaisha, nowOf } from "../context.tsx";
import { useHelpers } from "../helpers.tsx";
import { Btn, Caption, Disclosure } from "../kit.tsx";
import { formValues } from "../kit.tsx";

const hhmm = (at: string | undefined) => (at && at.length >= 16 ? at.slice(11, 16) : at);

export function ChatView() {
  const k = useKaisha();
  const { t, act, go } = k;
  const { memberName } = useHelpers();
  const c = k.q("chat", k.nav.channel);
  const me: string = c.me;
  const current: string | undefined = c.current;
  const unread = current ? (c.channels as any[]).find((r) => r.channel["channel/id"] === current)?.unread ?? 0 : 0;
  useEffect(() => { if (current && unread > 0) void act({ type: "chat/read", channel: current }); }, [current, unread, act]);
  const label = (ch: any) => ch["channel/kind"] === "dm"
    ? t("chat/dm", { name: memberName((ch["channel/members"] as string[]).find((m) => m !== me) ?? me) })
    : `# ${ch["channel/name"]}`;
  const Meta = ({ m }: { m: any }) => (
    <>
      <div className="msg__meta"><strong>{memberName(m["message/author"])}</strong><span className="caption muted">{hhmm(m["message/at"])}</span></div>
      <p className="msg__body">{m["message/body"]}</p>
    </>
  );
  return (
    <>
      <nav className="segments" aria-label={t("chat/heading")}>
        {(c.channels as any[]).map((r) => (
          <button key={r.channel["channel/id"]} className="segment" type="button" aria-pressed={current === r.channel["channel/id"]} onClick={() => go({ channel: r.channel["channel/id"] })}>
            {label(r.channel) + (r.unread > 0 ? ` · ${t("chat/unread", { n: r.unread })}` : "")}
          </button>))}
      </nav>
      <details className="disclosure">
        <summary className="caption link">{t("chat/open-dm")}</summary>
        <div className="actions">
          {(k.s.company["company/members"] as any[]).filter((m) => m["member/id"] !== me).map((m) => (
            <Btn key={m["member/id"]} style="text" onClick={() => { void act({ type: "chat/open-dm", with: m["member/id"] }).then(async (ok) => { if (ok) go({ channel: (k.q("dm-id", me, m["member/id"]) as string) }); }); }}>{m["member/name"]}</Btn>))}
        </div>
      </details>
      {current ? <>
        <ul className="messages">
          {(c.messages as any[]).map((row) => (
            <li className="msg" key={row.message["message/id"]}>
              <Meta m={row.message} />
              {(row.replies as any[]).length ? <ul className="thread">{(row.replies as any[]).map((r) => <li className="msg msg--reply" key={r["message/id"]}><Meta m={r} /></li>)}</ul> : null}
              <Disclosure summary={(row.replies as any[]).length ? t("chat/replies", { n: row.replies.length }) : t("chat/reply")} summaryClass="caption link">
                <form className="compose" onSubmit={(e) => { const { v } = formValues(e); const form = e.currentTarget; void act({ type: "chat/post", channel: current, parent: row.message["message/id"], body: v.body!, at: nowOf() }).then((ok) => { if (ok) form.reset(); }); }}>
                  <span className="compose__input"><input name="body" required placeholder={t("chat/placeholder-short")} /></span>
                  <Btn style="tonal" type="submit">{t("chat/send")}</Btn>
                </form>
              </Disclosure>
            </li>))}
        </ul>
        <div className="spacer" />
        <form className="compose compose--main" onSubmit={(e) => { const { v } = formValues(e); const form = e.currentTarget; void act({ type: "chat/post", channel: current, body: v.body!, at: nowOf() }).then((ok) => { if (ok) form.reset(); }); }}>
          <span className="compose__input"><input name="body" required placeholder={t("chat/placeholder-short")} /></span>
          <Btn style="primary" type="submit">{t("chat/send")}</Btn>
        </form>
      </> : <Caption>{t("chat/heading")}</Caption>}
    </>
  );
}
