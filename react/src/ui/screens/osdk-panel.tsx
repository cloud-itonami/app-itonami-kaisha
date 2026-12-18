import { useEffect, useState } from "react";
import { OsdkProvider, useOsdkObjects } from "@osdk/react";
import { $Objects } from "../../../../osdk/sdk/dist/index.js";
import { projectState, type Projection } from "../../osdk/projection.ts";
import { applyProjection } from "../../osdk/sync.ts";
import { useKaisha } from "../context.tsx";
import { useDevice } from "../device-context.tsx";
import { Banner, Btn, Caption, Card, Chip, Section, useFormat } from "../kit.tsx";
import { CardDialog } from "./approval.tsx";

function useProjection(): Projection | null {
  const k = useKaisha();
  const [p, setP] = useState<Projection | null>(null);
  useEffect(() => { let live = true; void projectState(k.stateEdn, k.today).then((x) => { if (live) setP(x); }); return () => { live = false; }; }, [k.stateEdn, k.today]);
  return p;
}

/** Books screen: the ledger snapshot into the on-device ontology, behind the `card` confirmation tier. */
export function MirrorPanel() {
  const k = useKaisha();
  const { device } = useDevice();
  const { yen } = useFormat();
  const proj = useProjection();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (!device || !proj) return null;
  const blocked = proj.ledger.status !== "ready";
  const w = proj.ledger.status === "ready" ? proj.ledger.write.fields : null;
  return (
    <Card>
      <strong className="card__title">{k.l("mirror/title")}</strong>
      <Caption>{k.l("mirror/body")}</Caption>
      {proj.ledger.status === "empty" ? <Caption>{k.l("mirror/blocked-empty")}</Caption> : null}
      {proj.ledger.status === "blocked" ? <Chip tone="warning">{k.l("mirror/blocked-unbalanced")}</Chip> : null}
      <Btn style="tonal" id="mirror-open" disabled={blocked} onClick={() => setOpen(true)}>{k.l("mirror/button")}</Btn>
      {msg ? <Caption cls="text">{msg}</Caption> : null}
      {open && w ? <CardDialog titleId="mirror-title" title={k.l("mirror/title")} effects={[
        k.l("mirror/effect-totals", { assets: yen(Number(w.assetsMinor)), liabilities: yen(Number(w.liabilitiesMinor)), equity: yen(Number(w.equityMinor)) }),
        k.l("mirror/effect-local"), `SHA-256 ${String(w.trialBalanceSha256).slice(0, 16)}…`,
      ]} allowed confirmLabel={k.t("approval/confirm")} onCancel={() => setOpen(false)}
        onConfirm={() => { void applyProjection(device.client, proj, { ledgerCardConfirmed: true }).then((r) => { setMsg(k.l("pin/records", { applied: r.applied.length, skipped: r.skipped.length })); setOpen(false); }).catch((e: Error) => { setMsg(e.message); setOpen(false); }); }} /> : null}
    </Card>
  );
}

function Records() {
  const k = useKaisha();
  const dec = useOsdkObjects($Objects.CorporateDecision as never) as { data?: unknown[] };
  const apr = useOsdkObjects($Objects.RingiApproval as never) as { data?: unknown[] };
  const snap = useOsdkObjects($Objects.CompanyLedgerSnapshot as never) as { data?: unknown[] };
  const rows: [string, unknown[] | undefined][] = [["osdk/decisions", dec.data], ["osdk/approvals", apr.data], ["osdk/snapshots", snap.data]];
  return (
    <div data-osdk-records="true">
      <div className="chips"><Chip tone="info">{k.l("osdk/unreviewed")}</Chip></div>
      {rows.map(([key, data]) => <Caption cls="text" key={key}>{`${k.l(key)}: ${data?.length ?? 0}`}</Caption>)}
    </div>
  );
}

/** Settings: encrypted pin to yataverse.com, through the broker only. */
export function PinPanel() {
  const k = useKaisha();
  const { device, brokerAvailable } = useDevice();
  const proj = useProjection();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (k.mode !== "encrypted" || !device) {
    return <Section title={k.l("pin/title")}><Banner tone="warning" title={k.l("store/offline-title")}>{k.l("store/offline-body")}</Banner></Section>;
  }
  return (
    <Section title={k.l("pin/title")}>
      <Caption>{k.l("pin/body")}</Caption>
      <Caption>{k.l("sql/note")}</Caption>
      <OsdkProvider client={device.client as never}><Records /></OsdkProvider>
      {!brokerAvailable ? <Caption cls="problem">{k.l("pin/no-broker")}</Caption> : null}
      <Btn style="primary" id="pin-send" disabled={!brokerAvailable || busy || !proj} onClick={() => {
        setBusy(true); setStatus(null);
        void (async () => {
          try {
            const r = await applyProjection(device.client, proj!);
            const pinned = await device.pin();
            setStatus(`${k.l("pin/records", { applied: r.applied.length, skipped: r.skipped.length })} ${k.l("pin/done", { id: pinned.packId.slice(0, 12) })}`);
          } catch (e) { setStatus(k.l("pin/failed", { code: (e as { code?: string }).code ?? (e as Error).message })); } finally { setBusy(false); }
        })();
      }}>{k.l("pin/button")}</Btn>
      {status ? <Caption cls="text">{status}</Caption> : null}
    </Section>
  );
}
