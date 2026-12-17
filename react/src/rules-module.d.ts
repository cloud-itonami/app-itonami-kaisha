declare module "*/rules.js" {
  export function initialState(): string;
  export function parseState(text: string): string | null;
  export function stateJson(stateEdn: string): unknown;
  export function dispatch(stateEdn: string, eventEdn: string): { state: string; error: string | null; problems: unknown[] | null };
  export function t(lang: string, key: string, params?: Record<string, unknown>): string;
  export function hasMsg(lang: string, key: string): boolean;
  export function missingKeys(): { "ja-only": string[]; "en-only": string[] };
  export function query(name: string, stateEdn: string, argsEdn?: string): unknown;
  export function lawTitle(id: string): string;
}
