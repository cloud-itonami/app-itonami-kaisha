// DS parts of the legacy UI (Figma "Awai DS"): same class names, so web/style.css and awai-ui.css apply unchanged.
import type { FormEvent, ReactNode } from "react";
import { useKaisha } from "./context.tsx";

export type Tone = "warning" | "info" | "up" | "down" | "neutral" | "error";
export const Icon = ({ name }: { name: string }) => <span className={`icon icon--${name}`} aria-hidden="true" />;
export const Chip = ({ tone, children }: { tone: Tone; children: ReactNode }) => <span className={`chip chip--${tone}`}>{children}</span>;
export const Banner = ({ tone, title, children }: { tone: "warning" | "error" | "info"; title: ReactNode; children?: ReactNode }) => (
  <div className={`banner banner--${tone}`} role={tone === "error" ? "alert" : undefined}>
    <strong className="banner__title">{title}</strong>
    {children ? <p className="banner__body">{children}</p> : null}
  </div>
);
export const Stat = ({ label, value }: { label: ReactNode; value: ReactNode }) => (
  <div className="stat"><span className="stat__label">{label}</span><span className="stat__value num">{value}</span></div>
);
export const Caption = ({ children, cls = "muted" }: { children: ReactNode; cls?: string }) => <p className={`caption ${cls}`}>{children}</p>;
export const Card = ({ children }: { children: ReactNode }) => <section className="card">{children}</section>;
export const H2 = ({ children }: { children: ReactNode }) => <h2>{children}</h2>;

export function Btn(p: { style: "primary" | "tonal" | "text"; onClick?: () => void; id?: string; destructive?: boolean; disabled?: boolean; type?: "button" | "submit"; children: ReactNode; className?: string }) {
  return (
    <button className={`awai-button awai-button--${p.style}${p.className ? ` ${p.className}` : ""}`} id={p.id} data-destructive={p.destructive ? "true" : undefined}
      disabled={p.disabled} type={p.type ?? "button"} onClick={p.onClick}>{p.children}</button>
  );
}
export const Field = ({ label, children, unit }: { label: ReactNode; children: ReactNode; unit?: ReactNode }) => (
  <label className="field"><span className="field__label">{label}</span><span className="field__box">{children}{unit ? <span className="field__unit">{unit}</span> : null}</span></label>
);
export const Select = ({ name, options, value, onChange }: { name: string; options: [string, string][]; value?: string; onChange?: (v: string) => void }) => (
  <select name={name} defaultValue={onChange ? undefined : value} value={onChange ? value : undefined} onChange={onChange ? (e) => onChange(e.target.value) : undefined}>
    {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
  </select>
);
export const Section = ({ title, children }: { title: ReactNode; children: ReactNode }) => <section className="section"><h2>{title}</h2>{children}</section>;

export function SettingsRow({ title, detail, onClick }: { title: ReactNode; detail?: ReactNode; onClick?: () => void }) {
  const text = <span className="settings-row__text"><span className="settings-row__title">{title}</span>{detail ? <span className="settings-row__detail">{detail}</span> : null}</span>;
  return onClick
    ? <button className="settings-row" type="button" onClick={onClick}>{text}<Icon name="chevron" /></button>
    : <div className="settings-row">{text}</div>;
}

export function Choice({ name, label, options, selected, note }: { name: string; label: ReactNode; options: [string, string][]; selected: string; note?: ReactNode }) {
  return (
    <fieldset className="choice" key={`${name}:${selected}`}>
      <legend className="field__label">{label}</legend>
      <div className="segments">
        {options.map(([v, l]) => (
          <label className="segment-radio" key={v}><input type="radio" name={name} value={v} defaultChecked={v === selected} /><span className="segment">{l}</span></label>
        ))}
      </div>
      {note ? <Caption>{note}</Caption> : null}
    </fieldset>
  );
}

/** FormData of a submitted form as a plain record (repeated names are available through getAll). */
export function formValues(e: FormEvent<HTMLFormElement>): { v: Record<string, string>; fd: FormData } {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const v: Record<string, string> = {};
  for (const [k, val] of fd.entries()) if (typeof val === "string") v[k] = val;
  return { v, fd };
}

export function Disclosure({ summary, summaryClass = "awai-button awai-button--text", open, children }: { summary: ReactNode; summaryClass?: string; open?: boolean; children: ReactNode }) {
  return <details className="disclosure" open={open}><summary className={summaryClass}>{summary}</summary>{children}</details>;
}

export function useFormat() {
  const { lang, t } = useKaisha();
  const nf = new Intl.NumberFormat(lang === "ja" ? "ja-JP" : "en-US");
  const num = (n: number) => nf.format(n);
  const yen = (n: number) => t("common/yen", { amount: num(n) });
  return { num, yen };
}
