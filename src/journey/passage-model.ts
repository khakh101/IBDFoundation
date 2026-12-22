// Two bowels seen from the inside, travelled at the same pace: a healthy one and one with IBD.
import { BackSide, Mesh, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer } from "three";
import { curve, type Vec } from "./curve";
import { tube } from "./tube";

export type Condition = "crohns" | "uc" | "mc";
export type Pane = { x: number; y: number; width: number; height: number };

const STEP = 0.12;
const END = 36;
const LINE = curve([[0, 0, 0], [0.7, 0.3, -9], [-0.7, -0.2, -19], [0.6, 0.5, -29], [-0.3, 0, -40]], STEP);
const NARROW = 18.4;
const TUNNEL = 25.4;
const TUNNEL_ANGLE = 5.6;
const UC_ENDS = 27;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bump = (x: number, at: number, w: number) => Math.exp(-(((x - at) / w) ** 2));
const turn = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// small bowel: close-set ring folds
const ringFold = (d: number, a: number) => (1 - Math.abs(Math.sin(d * 2.5 + 0.7 * Math.sin(a * 2 + d * 0.23) + 0.3 * Math.sin(a * 3 - d * 0.5)))) ** 2.2;
const ileum = (d: number, a: number) => 1.25 - 0.17 * ringFold(d, a);
const patch = (d: number) => Math.max(smooth(6.5, 9, d) * (1 - smooth(13.5, 15, d)), bump(d, NARROW, 1.7), bump(d, TUNNEL, 1.9));
function crohns(d: number, a: number) {
  const sick = patch(d);
  // a swollen wall loses its folds and takes up room; the shader draws the ulcers on it
  let r = ileum(d, a) * (1 - sick) + (1.04 + 0.05 * Math.sin(a * 3 + d * 1.7) * Math.sin(d * 2.3)) * sick;
  r *= 1 - 0.6 * bump(d, NARROW, 1.15);
  const hole = Math.exp(-(((d - TUNNEL) / 0.72) ** 6) - ((turn(a, TUNNEL_ANGLE) / 0.5) ** 6));
  return r + 2.8 * hole;
}

// large bowel: wide pouches between folds, on three long bands
const band = (a: number) => Math.max(0, Math.cos(a * 3)) ** 6;
const colon = (d: number, a: number) => 1.75 * (1 - 0.27 * (1 - Math.abs(Math.sin((d / 3.4) * Math.PI + 0.25 * Math.sin(a * 1.5))) ** 0.5) * (1 - 0.5 * band(a)) - 0.12 * band(a));
function colitis(d: number, a: number) {
  const sick = 1 - smooth(UC_ENDS - 0.8, UC_ENDS + 0.8, d);
  // the folds flatten out and the lining turns grainy
  const flat = 1.42 + 0.02 * Math.sin(d * 9 + a * 5) * Math.sin(a * 13 - d * 4) - 0.05 * bump(((d % 6.3) + 6.3) % 6.3, 3, 0.5) * Math.max(0, Math.sin(a * 2 + d));
  return colon(d, a) * (1 - sick) + flat * sick;
}

const VERT = /* glsl */ `
  attribute vec3 aC;
  attribute float aS, aT;
  uniform float uTime, uMove;
  varying vec3 vN, vV;
  varying float vS, vR;
  varying vec2 vA;
  void main() {
    float w = pow(max(0.0, cos(aS * 0.33 - uTime * 0.8)), 14.0);
    vec3 p = aC + (position - aC) * (1.0 - uMove * w);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalMatrix * normal; vV = -mv.xyz; vS = aS; vA = vec2(cos(aT), sin(aT)); vR = length(position - aC);
    gl_Position = projectionMatrix * mv;
  }
`;

// KIND 0 small bowel, 1 the same with Crohn's, 2 colon, 3 the same with ulcerative colitis
const FRAG = /* glsl */ `
  varying vec3 vN, vV;
  varying float vS, vR;
  varying vec2 vA;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  // wrapped round the tube, so there is no seam where the angle starts again
  float wall(float s, float t, float k) { return mix(noise(vec2(s, t) * k), noise(vec2(s, t - 6.2832) * k), smoothstep(5.2, 6.2832, t)); }
  // rounded islands of lining with cracks between them: how far from the edge, and which way it slopes
  vec3 cells(float s, float t) {
    vec2 p = vec2(s * 1.5, t * 14.0 / 6.2832), c = floor(p), to = vec2(0);
    float d1 = 9.0, d2 = 9.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 q = c + vec2(x, y);
      vec2 id = vec2(q.x, mod(q.y, 14.0));
      vec2 o = p - (q + 0.5 + 0.34 * (vec2(hash(id), hash(id + 7.7)) * 2.0 - 1.0));
      float d = length(o);
      if (d < d1) { d2 = d1; d1 = d; to = o; } else if (d < d2) d2 = d;
    }
    return vec3(d2 - d1, to);
  }
  float bump(float x, float a, float w) { float q = (x - a) / w; return exp(-q * q); }
  void main() {
    float vT = mod(atan(vA.y, vA.x) + 6.2832, 6.2832);
    vec3 n = -normalize(vN), v = normalize(vV);
    float dist = length(vV);
    float near = exp(-dist * 0.13);
    float grain = wall(vS, vT, 6.0) * 0.5 + wall(vS, vT, 14.0) * 0.3 + wall(vS, vT, 30.0) * 0.2;
    vec3 base = KIND < 2 ? vec3(0.965, 0.63, 0.60) : vec3(0.955, 0.60, 0.585);
    // a calm lining is thin enough for its fine blood vessels to show
    float a1 = abs(wall(vS, vT, 1.5) - 0.5), a2 = abs(wall(vS + 9.0, vT, 3.1) - 0.5);
    float vessels = max(1.0 - smoothstep(0.0, 0.035, a1), 0.7 * (1.0 - smoothstep(0.0, 0.045, a2)));
    base = mix(base, vec3(0.76, 0.27, 0.32), vessels * (KIND < 2 ? 0.16 : 0.42) * near);
    float shine = 0.16;
    #if KIND == 1
      float sick = max(max(smoothstep(6.0, 8.6, vS) * (1.0 - smoothstep(13.6, 15.2, vS)), bump(vS, ${NARROW.toFixed(1)}, 1.9)), bump(vS, ${TUNNEL.toFixed(1)}, 2.1));
      vec3 cell = cells(vS + 0.25 * (grain - 0.5), vT + 0.1 * (wall(vS, vT, 3.0) - 0.5));
      float gap = cell.x;
      float soft = 0.02 + dist * 0.012;
      float crack = 1.0 - smoothstep(0.05 - soft, 0.15 + soft + 0.12 * wall(vS + 5.0, vT, 1.3), gap);
      float high = smoothstep(0.0, 0.6, gap);
      // the side of each cobble that faces the viewer catches more light
      float facing = 1.0 - 0.34 * cell.y * near;
      vec3 stone = mix(vec3(0.83, 0.32, 0.37), vec3(0.94, 0.52, 0.51), grain * 0.6 + high * 0.4);
      vec3 ulcer = mix(vec3(0.95, 0.83, 0.66), vec3(0.84, 0.62, 0.46), wall(vS, vT, 9.0));
      vec3 rim = vec3(0.66, 0.14, 0.22);
      vec3 ill = mix(stone, rim, (1.0 - smoothstep(0.12, 0.42, gap)) * 0.6);
      ill = mix(ill, ulcer, crack);
      base = mix(base, ill * facing, sick);
      float hole = smoothstep(1.3, 1.75, vR);
      base = mix(base, vec3(0.24, 0.03, 0.09), hole);
      base = mix(base, rim, smoothstep(1.16, 1.3, vR) * (1.0 - smoothstep(1.3, 1.5, vR)) * step(20.0, vS) * 0.7);
      shine = 0.24;
    #elif KIND == 3
      float sick = 1.0 - smoothstep(${(UC_ENDS - 0.6).toFixed(1)}, ${(UC_ENDS + 0.7).toFixed(1)}, vS + 0.5 * sin(vT * 3.0));
      float spots = smoothstep(0.69, 0.76, wall(vS + 3.0, vT, 4.4) * 0.7 + wall(vS, vT, 11.0) * 0.3);
      float halo = smoothstep(0.56, 0.69, wall(vS + 3.0, vT, 4.4) * 0.7 + wall(vS, vT, 11.0) * 0.3);
      float blood = smoothstep(0.86, 0.93, wall(vS + 17.0, vT, 7.0)) * 0.8;
      vec3 ill = mix(vec3(0.80, 0.24, 0.29), vec3(0.89, 0.38, 0.39), grain);
      ill = mix(ill, vec3(0.62, 0.10, 0.17), halo * 0.55);
      ill = mix(ill, vec3(0.95, 0.80, 0.64), spots * 0.8);
      ill = mix(ill, vec3(0.55, 0.03, 0.09), blood);
      base = mix(base, ill, sick);
      shine = 0.26;
    #endif
    base *= mix(1.0, 0.86 + 0.28 * grain, near);
    float face = clamp(dot(n, v), 0.0, 1.0);
    vec3 c = base * (0.42 + 0.70 * face) + vec3(1.0, 0.80, 0.74) * pow(1.0 - face, 3.0) * 0.12;
    c += vec3(shine) * pow(face, 16.0) * near;
    c = mix(c, vec3(0.42, 0.13, 0.19), 1.0 - exp(-dist * 0.062));
    gl_FragColor = vec4(c, 1.0);
  }
`;

const WALLS: Record<Condition, [number, number]> = { crohns: [0, 1], uc: [2, 3], mc: [2, 2] };
const SHAPES = [ileum, crohns, colon, colitis];

export function createPassage(canvas: HTMLCanvasElement, condition: Condition, { low = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0x6b2130, 1);
  renderer.setScissorTest(true);
  const scene = new Scene();
  const camera = new PerspectiveCamera(70, 1, 0.05, 80);
  const time = { value: 0 };
  const move = { value: 0.04 };
  const meshes = new Map<number, Mesh>();
  for (const kind of new Set(WALLS[condition])) {
    const geometry = tube({ line: LINE, step: STEP, offset: 0, sides: low ? 72 : 128, radius: SHAPES[kind] });
    const material = new ShaderMaterial({ uniforms: { uTime: time, uMove: move }, vertexShader: VERT, fragmentShader: FRAG, defines: { KIND: kind }, side: BackSide });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    meshes.set(kind, mesh);
  }
  const at = (d: number): Vec => {
    const f = Math.max(0, Math.min(LINE.length - 2, d / STEP));
    const i = Math.floor(f);
    return [0, 1, 2].map((k) => LINE[i][k] + (LINE[i + 1][k] - LINE[i][k]) * (f - i)) as Vec;
  };
  // where the tunnel opens, so the camera can turn towards it
  const opening = at(TUNNEL);
  if (condition === "crohns") {
    const g = meshes.get(1)!.geometry.getAttribute("position");
    const sides = g.count / LINE.length;
    const v = Math.round(TUNNEL / STEP) * sides + Math.round((TUNNEL_ANGLE / (Math.PI * 2)) * sides);
    [g.getX(v), g.getY(v), g.getZ(v)].forEach((x, k) => (opening[k] += (x - opening[k]) * 0.42));
  }
  let height = 1;

  return {
    resize(w: number, h: number, ratio: number) {
      height = h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    },
    /** d: how far along (cm); panes: where the healthy and the affected bowel go on the canvas */
    render(d: number, panes: [Pane, Pane], look: { time: number; still: boolean }) {
      time.value = look.time;
      move.value = look.still ? 0 : 0.04;
      const here = Math.min(d, END - 9);
      WALLS[condition].forEach((kind, i) => {
        const p = panes[i];
        meshes.forEach((m, k) => (m.visible = k === kind));
        renderer.setViewport(p.x, height - p.y - p.height, p.width, p.height);
        renderer.setScissor(p.x, height - p.y - p.height, p.width, p.height);
        camera.aspect = p.width / p.height;
        camera.fov = camera.aspect > 1.2 ? 64 : 76;
        camera.position.set(...at(here));
        const aim = at(here + 4.5);
        const turnTo = condition === "crohns" ? smooth(20.6, 22.6, here) * 0.75 : 0;
        camera.lookAt(...(aim.map((x, k) => x + (opening[k] - x) * turnTo) as Vec));
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      });
    },
    dispose() {
      meshes.forEach((m) => {
        m.geometry.dispose();
        (m.material as ShaderMaterial).dispose();
      });
      renderer.dispose();
    },
  };
}
