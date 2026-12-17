import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import type { Broker } from "@itonami/series-app/osdk-host";
import { boot, openOffline, type BootResult } from "./boot.ts";
import { createDevice, type KaishaDevice } from "./osdk/device.ts";
import { IndexedDbKeyCustody } from "./storage/custody.ts";
import { KaishaProvider } from "./ui/context.tsx";
import { DeviceContext } from "./ui/device-context.tsx";
import { local } from "./ui/messages.ts";
import { Shell } from "./ui/shell.tsx";
import { Banner, Btn } from "./ui/kit.tsx";
import type { Lang } from "./rules.ts";

/**
 * The Kotoba client-runtime broker handle. The runtime has not published its name in this repository;
 * `globalThis.kotobaClientRuntime.broker` is the assumed one (unverified, see docs/react-ontology-sql.md).
 * Nothing is created here: no handle means no upload. The app never calls fetch to yataverse.com itself.
 */
export function resolveBroker(g: typeof globalThis = globalThis): Broker | null {
  const b = (g as { kotobaClientRuntime?: { broker?: Broker } }).kotobaClientRuntime?.broker;
  return b && typeof b.invoke === "function" ? b : null;
}

function Locked({ code, offlineAllowed, onOffline }: { code: string; offlineAllowed: boolean; onOffline(): void }) {
  const lang: Lang = navigator.language?.startsWith("en") ? "en" : "ja";
  return (
    <div className="shell"><main className="content">
      <h1>Kaisha</h1>
      <Banner tone="error" title={local(lang, "store/locked-title")}>{local(lang, `store/${code}`) === `store/${code}` ? local(lang, "store/KAISHA_STORE_UNAVAILABLE") : local(lang, `store/${code}`)}</Banner>
      <div className="actions">
        <Btn style="primary" id="store-retry" onClick={() => location.reload()}>{local(lang, "store/retry")}</Btn>
        {offlineAllowed ? <Btn style="text" id="store-offline" onClick={onOffline}>{local(lang, "store/offline-button")}</Btn> : null}
      </div>
    </main></div>
  );
}

async function start() {
  const root = createRoot(document.getElementById("app")!);
  const lang: Lang = navigator.language?.startsWith("en") ? "en" : "ja";
  document.documentElement.lang = lang;
  const offlineFlag = new URLSearchParams(location.search).get("offline") === "1";
  const broker = resolveBroker();
  let result: BootResult = await boot({ storage: localStorage, custody: new IndexedDbKeyCustody(), broker, offlineFlag });

  const render = (r: BootResult, device: KaishaDevice | null) => {
    if (r.kind === "locked") {
      root.render(<StrictMode><Locked code={r.code} offlineAllowed={r.offlineAllowed} onOffline={() => { result = openOffline(r.legacy); void run(); }} /></StrictMode>);
      return;
    }
    root.render(
      <StrictMode>
        <DeviceContext.Provider value={{ device, brokerAvailable: broker !== null }}>
          <KaishaProvider initialState={r.stateEdn} store={r.kind === "ready" ? r.store : null} initialLang={lang}>
            <Shell legacy={r.kind === "ready" ? r.legacy : null} />
          </KaishaProvider>
        </DeviceContext.Provider>
      </StrictMode>,
    );
  };
  const run = async () => {
    let device: KaishaDevice | null = null;
    if (result.kind === "ready") {
      try { device = await createDevice({ companyId: result.companyId, keyBytes: await result.custody.storeKey(result.companyId), broker }); } catch { device = null; }
    }
    render(result, device);
  };
  await run();
}

void start();
