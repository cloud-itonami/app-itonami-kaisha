import { useKaisha, type ScreenId, type Tab } from "./context.tsx";
import { useHelpers } from "./helpers.tsx";
import { Banner, Btn, Icon } from "./kit.tsx";
import { ApprovalDialog } from "./screens/approval.tsx";
import { BooksView } from "./screens/books.tsx";
import { ChatView } from "./screens/chat.tsx";
import { HomeView } from "./screens/home.tsx";
import { MeetingsView, VoteView } from "./screens/meetings.tsx";
import { MoveView, ProcedureView } from "./screens/procedures.tsx";
import { RingiView } from "./screens/ringi.tsx";
import { AddressView, ArticlesView, CompanyView, IdentityView, MembersView, OfficersView, SettingsList } from "./screens/settings.tsx";
import { removeLegacy } from "../boot.ts";

const SCREENS: Record<Exclude<ScreenId, null>, { title: string; subtitle?: string; parent: ScreenId }> = {
  settings: { title: "settings/title", parent: null },
  company: { title: "settings/row-company", parent: "settings" },
  articles: { title: "settings/row-articles", parent: "settings" },
  officers: { title: "settings/row-officers", parent: "settings" },
  members: { title: "settings/row-members", parent: "settings" },
  address: { title: "settings/row-address", parent: "settings" },
  identity: { title: "identity/title", parent: "settings" },
  move: { title: "proc/move-title", subtitle: "proc/move-subtitle", parent: null },
  procedure: { title: "proc/candidates-title", parent: null },
};
const TABS: [Tab, string][] = [["home", "calendar"], ["meetings", "meeting"], ["ringi", "approval"], ["books", "ledger"], ["chat", "chat"]];

function AppBar(p: { title: string; subtitle?: string; onBack?: () => void; onSettings?: () => void }) {
  const { t } = useKaisha();
  return (
    <header className="app-bar">
      {p.onBack ? <button className="icon-button app-bar__back" type="button" aria-label={t("common/back")} onClick={p.onBack}><Icon name="back" /></button> : null}
      <div className="app-bar__text"><h1>{p.title}</h1><p>{p.subtitle}</p></div>
      {p.onSettings ? <button className="icon-button" type="button" aria-label={t("settings/open")} onClick={p.onSettings}><Icon name="settings" /></button> : null}
    </header>
  );
}

function ErrorBanner() {
  const k = useKaisha();
  const { problemText } = useHelpers();
  if (!k.error || k.approval) return null;
  const { code, problems } = k.error;
  if (code === "storage-save-failed") return <Banner tone="error" title={k.l("store/save-failed")}>{k.error.store ? k.l(`store/${k.error.store}`) : undefined}</Banner>;
  if (code === "KAISHA_STORE_CONFLICT") return <Banner tone="error" title={k.l("store/KAISHA_STORE_CONFLICT")} />;
  const body = problems?.length ? problems.map(problemText).join(" ") : k.has(`error-body/${code}`) ? k.t(`error-body/${code}`) : undefined;
  return <Banner tone="error" title={k.has(`error/${code}`) ? k.t(`error/${code}`) : k.t("error/generic", { code })}>{body}</Banner>;
}

export function Shell({ legacy }: { legacy: string | null }) {
  const k = useKaisha();
  const { t, s, nav, go } = k;
  const { matterLabel } = useHelpers();
  const screen = nav.screen;
  const m = nav.vote ? (s.meetings as any[]).find((x) => x["meeting/id"] === nav.vote!.meeting) : null;
  const a = m ? (m["meeting/agenda"] as any[]).find((x) => x["agenda/id"] === nav.vote!.agenda) : null;
  const name = s.company["company/name"];
  const bar = screen
    ? <AppBar title={t(SCREENS[screen].title)} onBack={() => go({ screen: SCREENS[screen].parent })}
        subtitle={screen === "settings" ? name : screen === "procedure" ? t("proc/candidates-subtitle", { date: nav.procedure ? (s.procedures as any[]).find((x) => x["procedure/id"] === nav.procedure)?.["moved-on"] : nav.move?.movedOn }) : SCREENS[screen].subtitle ? t(SCREENS[screen].subtitle!) : t("settings/title")} />
    : a ? <AppBar title={m["meeting/title"]} subtitle={matterLabel(m["meeting/body"], a["agenda/matter"])} onBack={() => go({ vote: null })} />
      : <AppBar title={t("app/title")} subtitle={name} onSettings={() => go({ screen: "settings" })} />;
  const body = (() => {
    switch (screen) {
      case "settings": return <SettingsList />;
      case "company": return <CompanyView />;
      case "articles": return <ArticlesView />;
      case "officers": return <OfficersView />;
      case "members": return <MembersView />;
      case "address": return <AddressView />;
      case "identity": return <IdentityView />;
      case "move": return <MoveView />;
      case "procedure": return <ProcedureView />;
      default:
        if (a) return <VoteView />;
        return { home: <HomeView />, meetings: <MeetingsView />, ringi: <RingiView />, books: <BooksView />, chat: <ChatView /> }[nav.tab];
    }
  })();
  return (
    <>
      <div className="shell" {...(k.approval ? { inert: true } : {})}>
        {bar}
        <main className="content">
          {k.mode === "offline" ? <Banner tone="warning" title={k.l("store/offline-title")}>{k.l("store/offline-body")}</Banner> : null}
          {legacy && k.mode === "encrypted" ? <Banner tone="info" title={k.l("store/legacy-found")}>
            <Btn style="tonal" id="legacy-migrate" onClick={() => void k.replaceState(legacy).then((ok) => { if (ok) { removeLegacy(localStorage); location.reload(); } })}>{k.l("store/legacy-migrate")}</Btn>
          </Banner> : null}
          <ErrorBanner />
          {body}
        </main>
        {!screen ? <nav className="tabs" aria-label="Kaisha">
          {TABS.map(([key, ic]) => (
            <a key={key} href={`#${key}`} className="tab" aria-current={key === nav.tab && !a ? "page" : undefined} onClick={(e) => { e.preventDefault(); go({ tab: key, vote: null }); }}>
              <span className="tab__indicator"><Icon name={ic} /></span><span className="tab__label">{t(`tab/${key}`)}</span>
            </a>))}
        </nav> : null}
      </div>
      <ApprovalDialog />
    </>
  );
}
