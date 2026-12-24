import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { dispatch, hasMessage, kw, query, stateJson, translate, type Json, type Lang } from "../rules.ts";
import type { EdnValue } from "../edn.ts";
import { KaishaStoreError } from "../storage/errors.ts";
import type { YataverseSqlStore } from "../storage/yataverse-sql-store.ts";
import { local } from "./messages.ts";

export type Tab = "home" | "meetings" | "ringi" | "books" | "chat";
export type ScreenId = "settings" | "company" | "articles" | "officers" | "members" | "address" | "identity" | "move" | "procedure" | null;
export type Event = { type: string } & Record<string, EdnValue>;

export interface ApprovalRequest { op: string; ev: Event; evidence: string; openerId: string; onSuccess?: () => void }

/** The move typed into the form. It lives in memory only: showing candidates is a read, recording is a separate act. */
export interface MoveDraft { country: string; to: string; movedOn: string; confirmed: boolean }

export interface Nav { move: MoveDraft | null; tab: Tab; screen: ScreenId; vote: { meeting: string; agenda: string } | null; channel: string | null; procedure: string | null }

export interface Kaisha {
  stateEdn: string;
  s: Json;
  lang: Lang;
  setLang(l: Lang): void;
  t(key: string, params?: Record<string, unknown>): string;
  has(key: string): boolean;
  l(key: string, params?: Record<string, string | number>): string;
  q(name: string, ...args: EdnValue[]): Json;
  today: string;
  nav: Nav;
  go(patch: Partial<Nav>): void;
  error: { code: string; problems: Json[] | null; store?: string } | null;
  clearError(): void;
  act(ev: Event): Promise<boolean>;
  approval: ApprovalRequest | null;
  openApproval(op: string, ev: Event, openerId: string, onSuccess?: () => void): void;
  closeApproval(): void;
  setEvidence(v: string): void;
  mode: "encrypted" | "offline";
  replaceState(stateEdn: string): Promise<boolean>;
}

const Ctx = createContext<Kaisha | null>(null);
export const useKaisha = (): Kaisha => { const v = useContext(Ctx); if (!v) throw new Error("KAISHA_CONTEXT_MISSING"); return v; };

const pad = (n: number) => String(n).padStart(2, "0");
export const todayOf = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const nowOf = (d = new Date()) => `${todayOf(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export function KaishaProvider(props: { initialState: string; store: YataverseSqlStore | null; initialLang: Lang; onSaved?: (rev: number) => void; children: ReactNode }) {
  const [stateEdn, setStateEdn] = useState(props.initialState);
  const stateRef = useRef(props.initialState);
  const [lang, setLang] = useState<Lang>(props.initialLang);
  const [nav, setNav] = useState<Nav>({ tab: "home", screen: null, vote: null, channel: null, procedure: null, move: null });
  const [error, setError] = useState<Kaisha["error"]>(null);
  const [approval, setApproval] = useState<ApprovalRequest | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const { store } = props;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const commit = useCallback(async (next: string): Promise<boolean> => {
    try {
      if (store) { const rev = await store.save(next); props.onSaved?.(rev); } // sealed write first; memory changes only after it succeeded
    } catch (e) {
      const code = e instanceof KaishaStoreError ? e.code : "KAISHA_STORE_UNAVAILABLE";
      setError({ code: code === "KAISHA_STORE_CONFLICT" ? code : "storage-save-failed", problems: null, store: code });
      return false;
    }
    stateRef.current = next;
    setStateEdn(next);
    setError(null);
    return true;
  }, [store, props.onSaved]);

  const act = useCallback((ev: Event): Promise<boolean> => {
    const run = async (): Promise<boolean> => {
      const res = dispatch(stateRef.current, { on: todayOf(), at: nowOf(), ...ev });
      if (res.error) { setError({ code: res.error, problems: res.problems }); return false; }
      return commit(res.state);
    };
    const p = queue.current.then(run, run); // one operation at a time, in order
    queue.current = p.catch(() => undefined);
    return p;
  }, [commit]);

  const value = useMemo<Kaisha>(() => ({
    stateEdn, s: stateJson(stateEdn), lang, setLang,
    t: (key, params) => translate(lang, key, params),
    has: (key) => hasMessage(lang, key),
    l: (key, params) => local(lang, key, params),
    q: (name, ...args) => query(name, stateEdn, ...args),
    today: todayOf(), nav,
    go: (patch) => { setError(null); setNav((n) => ({ ...n, ...patch })); globalThis.scrollTo?.(0, 0); },
    error, clearError: () => setError(null),
    act, approval,
    openApproval: (op, ev, openerId, onSuccess) => setApproval({ op, ev, evidence: "", openerId, onSuccess }),
    closeApproval: () => setApproval(null),
    setEvidence: (v) => setApproval((a) => (a ? { ...a, evidence: v } : a)),
    mode: store ? "encrypted" : "offline",
    replaceState: (next) => commit(next),
  }), [stateEdn, lang, nav, error, approval, act, store, commit]);

  return <Ctx.Provider value={value}>{props.children}</Ctx.Provider>;
}

export { kw };
