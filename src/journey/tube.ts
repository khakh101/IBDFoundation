// Turns a centreline into a tube of any profile. Each vertex keeps its place along the route
// (aS), its angle (aT) and the centre it belongs to (aC), so the shader can squeeze, swell and
// colour the bowel by position.
import { BufferAttribute, BufferGeometry } from "three";
import type { Vec } from "./curve";

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export type TubeOptions = {
  line: Vec[];
  step: number;
  /** where this tube starts on the route */
  offset: number;
  /** freeze aS, for side branches such as the appendix */
  fixedS?: boolean;
  sides: number;
  radius: (d: number, angle: number) => number;
  /** centreline points and radii that shade this tube where they come close */
  neighbours?: { p: Vec; r: number; s: number }[];
};

/** The rings of a tube around a centreline: where each vertex sits and which way it faces. */
function rings(line: Vec[], sides: number, radius: (i: number, angle: number) => number, put: (v: number, i: number, angle: number, d: Vec, r: number) => void) {
  const n = line.length;
  let normal: Vec = [0, 0, 1];
  for (let i = 0; i < n; i++) {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(n - 1, i + 1)];
    const t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    // carry the frame along without twisting it
    if (i === 0 && Math.abs(t[2]) > 0.9) normal = [1, 0, 0];
    const k = dot(normal, t);
    normal = unit([normal[0] - t[0] * k, normal[1] - t[1] * k, normal[2] - t[2] * k]);
    const side = cross(t, normal);
    for (let j = 0; j < sides; j++) {
      const angle = (j / sides) * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      put(i * sides + j, i, angle, [normal[0] * c + side[0] * s, normal[1] * c + side[1] * s, normal[2] * c + side[2] * s], radius(i, angle));
    }
  }
}

export function tube(o: TubeOptions): BufferGeometry {
  const { line, sides } = o;
  const n = line.length;
  const pos = new Float32Array(n * sides * 3);
  const cen = new Float32Array(n * sides * 3);
  const sAt = new Float32Array(n * sides);
  const tAt = new Float32Array(n * sides);
  const ao = new Float32Array(n * sides).fill(1);

  const dirs: Vec[] = [];
  rings(line, sides, (i, angle) => o.radius(i * o.step, angle), (v, i, angle, d, r) => {
    dirs.push(d);
    for (let m = 0; m < 3; m++) {
      pos[v * 3 + m] = line[i][m] + d[m] * r;
      cen[v * 3 + m] = line[i][m];
    }
    sAt[v] = o.offset + (o.fixedS ? 0 : i * o.step);
    tAt[v] = angle;
  });

  if (o.neighbours) {
    // soft contact shading, worked out on every fourth ring and blended between them
    const every = 4;
    const shade = (i: number, j: number) => {
      const v = i * sides + j;
      const d = dirs[v];
      let sum = 0;
      for (const q of o.neighbours!) {
        if (Math.abs(q.s - sAt[v]) < 4) continue;
        const to: Vec = [q.p[0] - pos[v * 3], q.p[1] - pos[v * 3 + 1], q.p[2] - pos[v * 3 + 2]];
        const l2 = dot(to, to);
        if (l2 > 40) continue;
        const l = Math.sqrt(l2);
        sum += (Math.max(0, dot(d, to) / l) * q.r * q.r) / Math.max(l2, q.r * q.r);
      }
      return 1 / (1 + sum * 0.42);
    };
    for (let i = 0; i < n; i += every) for (let j = 0; j < sides; j++) ao[i * sides + j] = shade(i, j);
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i / every) * every;
      const b = a + every < n ? a + every : a;
      if (i === a) continue;
      const t = (i - a) / every;
      for (let j = 0; j < sides; j++) ao[i * sides + j] = ao[a * sides + j] * (1 - t) + ao[b * sides + j] * t;
    }
  }

  const index = new Uint32Array((n - 1) * sides * 6);
  let w = 0;
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      index.set([a, b, a + sides, b, b + sides, a + sides], w);
      w += 6;
    }

  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  g.setAttribute("aC", new BufferAttribute(cen, 3));
  g.setAttribute("aS", new BufferAttribute(sAt, 1));
  g.setAttribute("aT", new BufferAttribute(tAt, 1));
  g.setAttribute("aO", new BufferAttribute(ao, 1));
  g.setIndex(new BufferAttribute(index, 1));
  g.computeVertexNormals();
  return g;
}

/** Lays an existing tube along another centreline, with the same number of rings. */
export function relay(g: BufferGeometry, line: Vec[], sides: number, radius: (i: number, angle: number) => number) {
  const pos = g.getAttribute("position") as BufferAttribute;
  const cen = g.getAttribute("aC") as BufferAttribute;
  rings(line, sides, radius, (v, i, _, d, r) => {
    const c = line[i];
    cen.setXYZ(v, c[0], c[1], c[2]);
    pos.setXYZ(v, c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r);
  });
  pos.needsUpdate = cen.needsUpdate = true;
  g.computeVertexNormals();
}

/** Closes a tube with a rounded end. */
export const dome = (d: number, r: number) => (d >= r ? 1 : Math.sqrt(Math.max(0.0004, 1 - (1 - d / r) ** 2)));
