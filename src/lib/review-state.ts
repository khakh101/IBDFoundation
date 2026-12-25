export type Item = { key: string; group: string; title: string; /** where visitors read it */ href?: string; version: string };
export type Review = {
  id: string; page: string; title: string; version: string; verdict: "approved" | "changes"; comment: string; links: string[]; wording_only: boolean;
  reviewer: string; gmc: string; /** a founder has checked the number */ trusted: boolean; handled: boolean; created_at: string;
};
export type State = "waiting" | "asked" | "again" | "approved" | "old";
export const STATES: Record<State, string> = { asked: "Changes requested", again: "Changed, please look again", old: "Approved, but the text has changed since", waiting: "Waiting for a doctor", approved: "Approved" };

/** Where a text stands. `list` has the newest first. An open request counts, whoever approved it since. */
export function stateOf(item: Item, list: Review[]): { state: State; by?: Review } {
  const mine = list.filter((r) => r.page === item.key);
  const open = mine.find((r) => r.verdict === "changes" && !r.handled);
  if (open) return { state: "asked", by: open };
  const last = mine[0];
  if (!last) return { state: "waiting" };
  if (last.verdict === "changes") return { state: "again", by: last };
  return { state: last.version === item.version ? "approved" : "old", by: last };
}

/** Web addresses, one on each line; DOIs are made into one. Null when a line is neither. */
export function papers(text: string): string[] | null {
  const lines = text.split(/\s+/).filter(Boolean).map((l) => (/^(doi:)?10\.\d{4,}\//i.test(l) ? `https://doi.org/${l.replace(/^doi:/i, "")}` : l));
  return lines.length <= 20 && lines.every((l) => l.length <= 500 && /^https?:\/\/[^\s/]+\.[^\s]+$/.test(l)) ? lines : null;
}
