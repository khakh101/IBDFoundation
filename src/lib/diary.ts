/** One day. No visits means a day without a bowel movement; a day that is missing was not filled in. */
export type Visit = { at?: string; type?: number; blood?: boolean };
export type Day = { visits: Visit[]; pain: number; tired: number; note: string };
export const EMPTY: Day = { visits: [], pain: 0, tired: 0, note: "" };
export const LEVELS = ["None", "Mild", "Moderate", "Severe"];

export const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
export const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const bloody = (d: Day) => d.visits.filter((v) => v.blood).length;
const one = (n: number) => Math.round(n * 10) / 10;

/** The type seen most often; the looser one when two are level. */
function usual(visits: Visit[]) {
  const count = Array(8).fill(0);
  for (const v of visits) if (v.type) count[v.type]++;
  const top = Math.max(...count);
  return top ? count.lastIndexOf(top) : null;
}

export function sayDay(d: Day | undefined) {
  if (!d) return "Nothing noted.";
  if (!d.visits.length) return "You did not open your bowels.";
  const n = bloody(d), type = usual(d.visits);
  return `You opened your bowels ${times(d.visits.length)}. ${n ? `Blood ${times(n)}.` : "No blood."}${type ? ` ${d.visits.length > 1 ? "Mostly type" : "Type"} ${type}.` : ""}`;
}

export function sumMonth(days: Day[]) {
  const visits = days.flatMap((d) => d.visits);
  return { noted: days.length, average: days.length ? one(visits.length / days.length) : 0, most: Math.max(0, ...days.map((d) => d.visits.length)), blood: days.filter(bloody).length, type: usual(visits) };
}

/** The weeks of a month, Monday first, with null outside it. */
export function weeks(y: number, m: number) {
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: last }, (_, i) => iso(y, m, i + 1))] as (string | null)[];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

export const severe = (d: Day | undefined) => !!d && d.visits.length >= 6 && bloody(d) > 0;
