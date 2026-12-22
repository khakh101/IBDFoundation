export type Vec = [number, number, number];

/** Catmull-Rom through the points, resampled at an even spacing. */
export function curve(P: number[][], step = 0.25): Vec[] {
  const p = [P[0], ...P, P[P.length - 1]];
  const raw: number[][] = [];
  for (let i = 1; i < p.length - 2; i++)
    for (let j = 0; j < 40; j++) {
      const t = j / 40;
      const [a, b, c, d] = p.slice(i - 1, i + 3);
      raw.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
    }
  raw.push(P[P.length - 1]);
  const out = [raw[0]];
  let need = step;
  for (let i = 1; i < raw.length; i++) {
    let a = raw[i - 1];
    const b = raw[i];
    let l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    while (l >= need) {
      a = a.map((v, k) => v + ((b[k] - v) * need) / l);
      out.push(a);
      l -= need;
      need = step;
    }
    need -= l;
  }
  return out as Vec[];
}
