// A small EDN writer. State and events cross into the pure rules (src/kaisha/*.cljc, built as
// target/rules/rules.js) as EDN text so keyword namespaces survive. Plain object keys are
// keywords ("ringi/id" -> :ringi/id); strings are strings; use kw() for keyword values.

export class Keyword {
  readonly name: string;
  constructor(name: string) {
    if (!/^[A-Za-z][A-Za-z0-9*+!_?<>=.-]*(\/[A-Za-z][A-Za-z0-9*+!_?<>=.-]*)?$/.test(name)) {
      throw new Error(`KAISHA_EDN_INVALID_KEYWORD: ${name}`);
    }
    this.name = name;
  }
}

export const kw = (name: string): Keyword => new Keyword(name.startsWith(":") ? name.slice(1) : name);

export type EdnValue =
  | null | undefined | boolean | number | string | Keyword
  | readonly EdnValue[] | ReadonlySet<EdnValue> | { readonly [key: string]: EdnValue };

export function edn(value: EdnValue): string {
  if (value === null || value === undefined) return "nil";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("KAISHA_EDN_NON_FINITE_NUMBER");
    return String(value);
  }
  if (typeof value === "string") return JSON.stringify(value);
  if (value instanceof Keyword) return `:${value.name}`;
  if (value instanceof Set) return `#{${[...value].map(edn).join(" ")}}`;
  if (Array.isArray(value)) return `[${value.map(edn).join(" ")}]`;
  const entries = Object.entries(value as { [key: string]: EdnValue }).filter(([, v]) => v !== undefined);
  return `{${entries.map(([k, v]) => `${edn(new Keyword(k))} ${edn(v)}`).join(" ")}}`;
}
