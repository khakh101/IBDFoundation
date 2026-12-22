/** What a member can keep: a day of the diary, a weight, height and units, medicines, questions. Keep in step with public.member_saves. */
export type Kind = "day" | "weight" | "body" | "medicines" | "questions";
/** kind, then a date (or "" where there is only one) */
export type Rows = Partial<Record<Kind, Record<string, unknown>>>;
export type Kept = { on: boolean; rows: Rows };
export type Item = { kind: Kind; key: string; data: unknown };

export const items = (rows: Rows): Item[] => Object.entries(rows).flatMap(([kind, r]) => Object.entries(r).map(([key, data]) => ({ kind: kind as Kind, key, data })));

export function withItem(rows: Rows, { kind, key, data }: Item): Rows {
  const next = { ...rows[kind], [key]: data };
  if (data === null) delete next[key];
  if (!Object.keys(next).length) return Object.fromEntries(Object.entries(rows).filter(([k]) => k !== kind));
  return { ...rows, [kind]: next };
}
