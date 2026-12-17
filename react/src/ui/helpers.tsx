import { lawTitle } from "../rules.ts";
import { useKaisha } from "./context.tsx";
import { Caption } from "./kit.tsx";

export function useHelpers() {
  const k = useKaisha();
  const memberName = (id: string): string => (k.s.company["company/members"] as any[]).find((m) => m["member/id"] === id)?.["member/name"] ?? id;
  const matterLabel = (body: string, matter: string) => k.t(body === "board" && matter === "approve-financials" ? "matter/approve-financials-board" : `matter/${matter}`);
  const problemText = (p: { code: string; limit?: number }) => {
    const key = `problem/${p.code}`;
    return k.has(key) ? k.t(key, { limit: p.limit }) : k.t("error/generic", { code: p.code });
  };
  const sourceLine = (id: string | null | undefined) => (id ? <Caption>{k.t("common/source-inline", { law: lawTitle(id) })}</Caption> : null);
  const placeName = (a: { country: string; subdivision: string } | null | undefined): string =>
    (a && (k.q("place-name", k_(a.country), k_(a.subdivision)) as string | null)) || k.t("proc/not-set");
  return { memberName, matterLabel, problemText, sourceLine, placeName };
}
import { kw } from "../rules.ts";
const k_ = (s: string) => kw(s);
export { k_ as kwOf };
