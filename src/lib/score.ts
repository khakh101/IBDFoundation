// A clinical score as data. The scores themselves are written in the library pages (in the database),
// as a ```score block of JSON; this file only knows how to add up.
export type Item = { group?: string; label: string; note?: string } & (
  | { type: "pick"; options: [label: string, points: number, code?: string][] }
  | { type: "number"; per?: number; min: number; max: number; step?: number; unit?: string }
  | { type: "ticks"; per: number; options: string[] }
);
type Test = { item: number; from?: number; over?: number; under?: number; to?: number };
export type Score = {
  name: string;
  items: Item[];
  max?: number;
  /** a total up to and including `to` has this meaning; the last band has no end */
  bands?: { to?: number; label: string }[];
  /** instead of a sum: met when every test in any one group is true */
  rule?: { any: Test[][]; met: string; unmet: string; /** items that stand in for each other: one of them is enough */ either?: number[] };
  /** instead of a sum: the chosen codes in a row */
  codes?: boolean;
  note?: string;
};
export type Answers = Record<number, string | boolean[] | undefined>;
export type Result = { done: number; needed: number; total?: number; label?: string; met?: boolean; parts: { label: string; points: number }[]; bad: number[] };

export function work(s: Score, a: Answers): Result {
  const value = s.items.map((it, i): number | null => {
    const v = a[i];
    if (it.type === "ticks") return (Array.isArray(v) ? v.filter(Boolean).length : 0) * it.per;
    if (typeof v !== "string" || v.trim() === "") return null;
    if (it.type === "pick") return it.options[Number(v)]?.[1] ?? null;
    const n = Number(v);
    return Number.isFinite(n) && n >= it.min && n <= it.max ? n : null;
  });
  const bad = s.items.flatMap((it, i) => (it.type === "number" && typeof a[i] === "string" && (a[i] as string).trim() !== "" && value[i] === null ? [i] : []));
  const needed = value.length;
  const done = value.filter((v) => v !== null).length;
  const out: Result = { done, needed, parts: [], bad };

  if (s.rule) {
    const { any, met, unmet, either = [] } = s.rule;
    // unknown is not the same as normal: one group must be true, or every group must hold a false
    const test = (t: Test) => {
      const v = value[t.item];
      if (v === null) return either.includes(t.item) && either.some((i) => value[i] !== null) ? false : null;
      return !((t.from !== undefined && v < t.from) || (t.over !== undefined && v <= t.over) || (t.under !== undefined && v >= t.under) || (t.to !== undefined && v > t.to));
    };
    const groups = any.map((g) => g.map(test));
    if (groups.some((g) => g.every((x) => x === true))) return { ...out, met: true, label: met };
    if (groups.every((g) => g.some((x) => x === false))) return { ...out, met: false, label: unmet };
    return out;
  }
  if (done < needed) return out;
  if (s.codes) {
    const label = s.items.map((it, i) => (it.type === "pick" ? (it.options[Number(a[i])][2] ?? "") : "")).join(" ").replace(/ +/g, " ").replace(/ \+/g, "+").replace(/ p$/, "p").trim();
    return { ...out, label };
  }
  out.parts = s.items.map((it, i) => ({ label: it.label, points: round(value[i]! * (it.type === "number" ? (it.per ?? 1) : 1)) }));
  out.total = round(out.parts.reduce((t, p) => t + p.points, 0));
  out.label = s.bands?.find((b) => b.to === undefined || out.total! <= b.to)?.label;
  return out;
}
const round = (n: number) => Math.round(n * 10) / 10;
