// The only door to the legal / approval / accounting rules. Everything here calls the ClojureScript
// build of src/kaisha/*.cljc; nothing in TypeScript re-implements a rule (AGENTS.md).
import * as rules from "../../target/rules/rules.js";
import { edn, kw, type EdnValue } from "./edn.ts";

export type Lang = "ja" | "en";
export type Json = any; // projections are data from the rules; their keys are "ns/name" strings

export const initialState = (): string => rules.initialState();
export const parseState = (text: string): string | null => rules.parseState(text);
export const stateJson = (stateEdn: string): Json => rules.stateJson(stateEdn);

export interface DispatchResult { state: string; error: string | null; problems: Json[] | null }

/** Apply one operation. A refusal keeps the previous state (`state` is returned unchanged). */
export function dispatch(stateEdn: string, event: { type: string } & Record<string, EdnValue>): DispatchResult {
  const { type, ...rest } = event;
  return rules.dispatch(stateEdn, edn({ type: kw(type), ...rest }));
}

export const query = (name: string, stateEdn: string, ...args: EdnValue[]): Json =>
  rules.query(name, stateEdn, edn(args));

export const translate = (lang: Lang, key: string, params?: Record<string, unknown>): string => rules.t(lang, key, params);
export const hasMessage = (lang: Lang, key: string): boolean => rules.hasMsg(lang, key);
export const missingKeys = () => rules.missingKeys();
export const lawTitle = (id: string): string => rules.lawTitle(id);

export { kw };
