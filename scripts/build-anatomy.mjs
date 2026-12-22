// Lays the bowel out in space and writes src/journey/anatomy.json (centrelines in centimetres,
// seen from the front: +x is the patient's left, +y up, +z towards the viewer).
//
//   node scripts/build-anatomy.mjs          rebuild, then check
//   node scripts/build-anatomy.mjs --check  only check: no two parts of the bowel pass through each other
//
// The colon and duodenum are placed by hand. The jejunum and ileum are one long rope, relaxed
// inside the space the colon frames: it pushes away from itself and from its neighbours, the
// jejunum is drawn to the patient's upper left, the ileum to the lower right and the pelvis.
import fs from "node:fs";
import { curve } from "../src/journey/curve.ts";

const OUT = new URL("../src/journey/anatomy.json", import.meta.url);
export const R = { colon: 2.05, sigmoid: 1.55, small: 0.98 };

const DUODENUM = [[-1.2, 8.2, -0.8], [-3.6, 8.7, -1.4], [-5.2, 7.2, -2.3], [-5.3, 4.4, -3.1], [-3.4, 2.5, -3.4], [0, 2.1, -3.6], [2.4, 3.2, -3.3], [3.4, 4.2, -2.4]];
const COLON = [[-9.2, -8.6, 0], [-9.5, -5, -0.3], [-9.8, 0, -0.8], [-9.5, 5, -1.2], [-8.3, 8.4, -0.6], [-5, 7.6, 2.2], [0, 5.4, 3.6], [5, 7.4, 2.2], [8.6, 10.6, -1.4], [10.5, 8.2, -2.8], [10.7, 3, -2.8], [10.6, -3, -2.4], [9.6, -7.6, -1.2], [6.6, -10, 0.6], [3, -9.2, 2.2], [0.2, -10.2, 2], [0.2, -12.8, -0.6], [0.3, -15.4, -2.4], [0.1, -18, -1.8], [0, -20.4, -1.2]];
const VALVE = [-8.6, -6.1, 0]; // inner side of the caecum, a little above its base

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a) => Math.hypot(...a);

function relax() {
  const colon = curve(COLON, 0.6), duo = curve(DUODENUM, 0.5);
  // start as a flat zigzag from the upper left of the abdomen to the lower right
  const start = [DUODENUM.at(-1), [4.7, 4.1, -1.4], [6, 3.2, -0.4]];
  let dir = 1;
  for (let row = 0; row < 9; row++) {
    const y = 2.4 - row * 1.15, z = row % 2 ? -1.7 : 0.7;
    const l = -5.6, r = 6.6;
    for (let i = 0; i <= 5; i++) start.push([dir > 0 ? r - ((r - l) * i) / 5 : l + ((r - l) * i) / 5, y, z]);
    dir = -dir;
  }
  start.push([-5.6, -6.6, 0.3], VALVE);
  const S = 0.5;
  const p = curve(start, S);
  const N = p.length;
  const PIN = 7; // the first few centimetres hold the bend where duodenum becomes jejunum
  const D = R.small * 2 + 0.22;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  for (let i = PIN; i < N - 1; i++) p[i] = p[i].map((v) => v + rnd() * 0.5);
  const push = (q, o, min, w) => {
    const d = sub(q, o), l = len(d) || 1e-6;
    if (l < min) for (let k = 0; k < 3; k++) q[k] += (d[k] / l) * (min - l) * w;
  };
  const ITER = 3600;
  for (let it = 0; it < ITER; it++) {
    const cool = Math.max(0, 1 - it / (ITER * 0.8));
    // the rope grows, so it has to fold: that is what makes the coils
    const rest = S * (1 + 0.5 * Math.min(1, it / (ITER * 0.6)));
    for (let i = PIN; i < N - 1; i++) {
      const u = i / N, q = p[i];
      // jejunum to the upper left of the body, ileum to the lower right and the pelvis
      const goal = u < 0.45 ? [4.2, -0.4, -0.7] : [-2.4, -4.8, -0.7];
      for (let k = 0; k < 3; k++) q[k] += (goal[k] - q[k]) * 0.0012 * cool + rnd() * 0.05 * cool;
      // bends stay round
      if (i > 2 && i < N - 3) for (let k = 0; k < 3; k++) q[k] += ((p[i - 2][k] + p[i + 2][k]) / 2 - q[k]) * 0.06;
      for (let j = i + 5; j < N; j++) {
        const d = sub(q, p[j]), l = len(d) || 1e-6;
        if (l < D) for (let k = 0; k < 3; k++) {
          const m = (d[k] / l) * (D - l) * 0.5;
          q[k] += m;
          if (j < N - 1) p[j][k] -= m;
        }
      }
      if (i < N - 7) for (const o of colon) push(q, o, R.colon + R.small + 0.15, 0.7);
      if (i > 4) for (const o of (i > 14 ? duo : duo.slice(0, -10))) push(q, o, R.small * 2 + 0.12, 0.7);
      q[2] = Math.max(-4.4, Math.min(2.6, q[2]));
      q[1] = Math.max(-9.6, q[1]);
    }
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < N - 1; i++) {
        const d = sub(p[i + 1], p[i]), l = len(d) || 1e-6;
        for (let k = 0; k < 3; k++) {
          const m = (d[k] / l) * (l - rest) * 0.5;
          if (i >= PIN) p[i][k] += m;
          if (i + 1 >= PIN && i + 1 < N - 1) p[i + 1][k] -= m;
        }
      }
  }
  // ease out any pinch the bends have kept
  for (let r = 0; r < 14; r++) {
    const q = p.map((v) => [...v]);
    for (let i = 1; i < N - 1; i++) for (let k = 0; k < 3; k++) p[i][k] = q[i][k] * 0.5 + (q[i - 1][k] + q[i + 1][k]) * 0.25;
  }
  return p;
}

const round = (P) => P.map((q) => q.map((v) => +v.toFixed(3)));

export function check(a) {
  const small = curve(a.small, 0.4), colon = curve(a.colon, 0.4), bad = [];
  const rOf = (i) => (i / colon.length > 0.62 ? R.sigmoid : R.colon);
  const test = (A, B, ra, rb, same, name) => {
    let min = 9, at = "";
    for (let i = 0; i < A.length; i++)
      for (let j = same ? i + Math.ceil((ra(i) * Math.PI * 1.1) / 0.4) : 0; j < B.length; j++) {
        if (!same && i > A.length - 9) continue; // the valve: the one place they meet
        const g = len(sub(A[i], B[j])) - ra(i) - rb(j);
        if (g < min) {
          min = g;
          at = `${i}/${A.length} and ${j}/${B.length}`;
        }
      }
    console.log(`${name}: closest gap ${min.toFixed(2)} cm (samples ${at})`);
    if (min < -0.12) bad.push(name);
  };
  test(small, small, () => R.small, () => R.small, true, "small bowel / itself");
  test(colon, colon, rOf, rOf, true, "colon / itself");
  test(small, colon, () => R.small, rOf, false, "small bowel / colon");
  if (bad.length) {
    console.error("Parts pass through each other:", bad.join(", "));
    process.exit(1);
  }
}

if (process.argv.includes("--check")) check(JSON.parse(fs.readFileSync(OUT, "utf8")));
else {
  const rope = relax();
  const data = { duodenumPoints: DUODENUM.length, small: round([...DUODENUM.slice(0, -1), ...rope.filter((_, i) => i % 2 === 0 || i === rope.length - 1)]), colon: COLON };
  fs.writeFileSync(OUT, JSON.stringify(data) + "\n");
  check(data);
}
