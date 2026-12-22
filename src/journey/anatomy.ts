// The bowel as one route: where each stop begins and ends, and a point anywhere along it.
// Distances here are model centimetres. The model is shortened (six metres of coils would be
// unreadable), so the distance shown to visitors comes from the real lengths in the page instead.
import data from "./anatomy.json";
import { curve, type Vec } from "./curve";

export const STEP = 0.2;
export const RADIUS = { small: 0.98, colon: 2.05, sigmoid: 1.55 };

export const STOPS = ["duodenum", "jejunum", "ileum", "terminal-ileum", "caecum", "ascending", "transverse", "descending", "sigmoid", "rectum"] as const;
export type StopId = (typeof STOPS)[number];

/** Rounds off the bends left by the control points. */
function soften(line: Vec[], passes: number): Vec[] {
  let p = line;
  for (let n = 0; n < passes; n++) p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : (q.map((v, k) => v * 0.5 + (p[i - 1][k] + p[i + 1][k]) * 0.25) as Vec)));
  return p;
}

export const SMALL = curve(data.small, STEP);
export const COLON = soften(curve(data.colon, STEP), 60);
export const SMALL_LENGTH = (SMALL.length - 1) * STEP;
export const COLON_LENGTH = (COLON.length - 1) * STEP;
export const TOTAL = SMALL_LENGTH + COLON_LENGTH;

/** Distance along a line at which it passes a given control point. */
function reach(line: Vec[], p: number[]) {
  let best = 0;
  let min = Infinity;
  line.forEach((q, i) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    if (d < min) [min, best] = [d, i];
  });
  return best * STEP;
}

const duodenumEnd = reach(SMALL, data.small[data.duodenumPoints - 1]);
const terminal = SMALL_LENGTH - 6;
const colonAt = (i: number) => SMALL_LENGTH + reach(COLON, data.colon[i]);

const ends = [duodenumEnd, duodenumEnd + (terminal - duodenumEnd) * 0.46, terminal, SMALL_LENGTH, SMALL_LENGTH + 4.4, colonAt(4), colonAt(8), colonAt(12), colonAt(16), TOTAL];

/** Start and end of each stop along the route. */
export const RANGE = Object.fromEntries(STOPS.map((id, i) => [id, [i ? ends[i - 1] : 0, ends[i]]])) as Record<StopId, [number, number]>;

export function pointAt(s: number): Vec {
  const [line, d] = s <= SMALL_LENGTH ? [SMALL, s] : [COLON, s - SMALL_LENGTH];
  const f = Math.max(0, Math.min(line.length - 1.001, d / STEP));
  const i = Math.floor(f);
  const t = f - i;
  return [0, 1, 2].map((k) => line[i][k] * (1 - t) + line[i + 1][k] * t) as Vec;
}
