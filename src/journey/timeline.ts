// The journey as one timeline. Scroll position is the single source of truth: sample() turns it
// into the whole state of the stage, so scrolling back plays everything backwards.
import { RANGE, SMALL_LENGTH, STOPS, TOTAL, pointAt, type StopId } from "./anatomy";

type Numbers = {
  /** what the camera looks at, how much height it sees (cm), and the angle it looks from */
  x: number; y: number; z: number; size: number; az: number; el: number;
  /** the heart's place on the route, and how visible it is */
  route: number; heart: number;
  /** the stretch in full colour, and how far the rest fades (0..1) */
  from: number; to: number; ghost: number;
  /** how much of the chosen condition shows */
  disease: number;
  /** how far the bowel has bent into the shape of the logo (0..1) */
  morph: number;
};
export type State = Numbers & {
  section: number;
  /** set while the camera is inside the bowel */
  passage: "jejunum" | "valve" | null;
  progress: number;
  /** a soft page-coloured curtain while the camera passes through the wall */
  veil: number;
};

const WHOLE: Numbers = { x: 0.4, y: -4, z: 0, size: 37, az: 0, el: 0.05, route: 0, heart: 1, from: 0, to: TOTAL, ghost: 0, disease: 0, morph: 0 };

const CAMERA: Record<StopId, { size: number; az: number; el: number }> = {
  duodenum: { size: 17, az: -0.35, el: 0.12 },
  jejunum: { size: 17, az: 0.3, el: 0.1 },
  ileum: { size: 18, az: -0.2, el: 0 },
  "terminal-ileum": { size: 13, az: 0.35, el: 0.1 },
  caecum: { size: 14, az: 0.25, el: 0.05 },
  ascending: { size: 23, az: -0.45, el: 0.08 },
  transverse: { size: 24, az: 0.05, el: 0.3 },
  descending: { size: 26, az: 0.5, el: 0.08 },
  sigmoid: { size: 18, az: 0.45, el: 0.12 },
  rectum: { size: 18, az: 0.6, el: 0.05 },
};

function stop(id: StopId): Numbers[] {
  const [a, b] = RANGE[id];
  const c = CAMERA[id];
  // look at the middle of the stretch, averaged so coils do not pull the camera about
  const pts = Array.from({ length: 9 }, (_, i) => pointAt(a + ((b - a) * i) / 8));
  const [x, y, z] = [0, 1, 2].map((k) => pts.reduce((sum, p) => sum + p[k], 0) / 9);
  const base = { x, y, z, ...c, heart: 1, from: a, to: id === "terminal-ileum" ? b + 0.6 : b, ghost: 1, disease: 1, morph: 0 };
  return [
    { ...base, route: a + 0.4 },
    { ...base, az: c.az + 0.14, route: b - 0.4 },
  ];
}

const KEYS: Record<string, Numbers[]> = {
  opening: [{ ...WHOLE, disease: 1 }],
  ...Object.fromEntries(STOPS.map((id) => [id, stop(id)])),
  "inside-jejunum": [stop("jejunum")[1], { ...stop("ileum")[0], route: RANGE.jejunum[1] }],
  "inside-valve": [stop("terminal-ileum")[1], stop("caecum")[0]],
  compare: [{ ...WHOLE, route: TOTAL, heart: 0, disease: 1 }],
  home: [{ ...WHOLE, route: TOTAL, heart: 0, el: 0 }, { ...WHOLE, route: TOTAL, el: 0, morph: 1 }, { ...WHOLE, route: TOTAL, el: 0, morph: 1 }],
};
/** Where in its scene each view is reached, when they are not evenly spread. */
const AT: Record<string, number[]> = { home: [0, 0.78, 1] };
const PASSAGES: Record<string, State["passage"]> = { "inside-jejunum": "jejunum", "inside-valve": "valve" };

export type Timeline = { ids: string[]; tops: number[]; heights: number[]; view: number; pos: number[]; keys: Numbers[] };

export function buildTimeline(ids: string[], tops: number[], heights: number[], view: number): Timeline {
  const pos: number[] = [];
  const keys: Numbers[] = [];
  ids.forEach((id, i) => {
    const span = Math.max(1, heights[i] - view);
    const ks = KEYS[id];
    ks.forEach((k, j) => {
      pos.push(tops[i] + (ks.length > 1 ? (AT[id]?.[j] ?? j / (ks.length - 1)) * span : 0));
      keys.push(k);
    });
    // a scene with a single view holds it for as long as its text is pinned
    if (ks.length === 1) {
      pos.push(tops[i] + span);
      keys.push(ks[0]);
    }
  });
  return { ids, tops, heights, view, pos, keys };
}

const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, t)));

function passageAt(tl: Timeline, y: number): Pick<State, "passage" | "progress" | "veil"> {
  let veil = 0;
  let passage: State["passage"] = null;
  let progress = 0;
  tl.ids.forEach((id, i) => {
    if (!PASSAGES[id]) return;
    const a = tl.tops[i] - tl.view * 0.5;
    const b = tl.tops[i] + tl.heights[i] - tl.view * 0.5;
    for (const edge of [a, b]) veil = Math.max(veil, 1 - Math.min(1, Math.abs(y - edge) / (tl.view * 0.24)));
    if (y >= a && y < b) {
      passage = PASSAGES[id];
      progress = (y - a) / (b - a);
    }
  });
  return { passage, progress, veil: ease(veil * 1.15) };
}

export function sample(tl: Timeline, y: number): State {
  let i = 0;
  while (i < tl.pos.length - 1 && tl.pos[i + 1] <= y) i++;
  const a = tl.keys[i];
  const b = tl.keys[Math.min(i + 1, tl.keys.length - 1)];
  const gap = tl.pos[Math.min(i + 1, tl.pos.length - 1)] - tl.pos[i];
  const t = gap > 0 ? ease((y - tl.pos[i]) / gap) : 0;
  const out = {} as Numbers;
  for (const k of Object.keys(a) as (keyof Numbers)[]) out[k] = a[k] + (b[k] - a[k]) * t;
  // between distant close-ups, draw back in mid-flight so the visitor keeps their bearings
  const far = Math.hypot(a.x - b.x, a.y - b.y) / Math.min(a.size, b.size);
  // the bend into the logo follows the scroll evenly; model.ts softens it along the tube
  out.morph = a.morph + (b.morph - a.morph) * (gap > 0 ? Math.min(1, (y - tl.pos[i]) / gap) : 0);
  out.size *= 1 + Math.min(0.55, far * 0.6) * Math.sin(Math.PI * t);
  let section = 0;
  tl.tops.forEach((top, s) => {
    if (y >= top - tl.view * 0.5) section = s;
  });
  return { ...out, section, ...passageAt(tl, y) };
}

/** The view a section settles on, for stills and for visitors who prefer no motion. */
export function settled(id: string): State {
  const ks = KEYS[id];
  const k = ks[0];
  const [a, b] = [k.from, k.to];
  const passage = PASSAGES[id] ?? null;
  return { ...k, route: id === "opening" ? 0 : (a + b) / 2, section: 0, passage, progress: passage === "valve" ? 0.3 : 0.4, veil: 0 };
}

/** How far up the colon ulcerative colitis reaches: 0 = rectum only, 1 = the whole colon. */
export const colitisStart = (amount: number) => RANGE.rectum[0] + (SMALL_LENGTH - 1 - RANGE.rectum[0]) * amount;
