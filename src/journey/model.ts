// The scene: the bowel seen from outside, two passages seen from inside, and the heart that travels.
import {
  BackSide, CanvasTexture, Group, LessEqualDepth, Mesh, PerspectiveCamera, Scene, ShaderMaterial, SRGBColorSpace, Sprite, SpriteMaterial, Vector2, WebGLRenderer,
} from "three";
import { COLON, COLON_LENGTH, RADIUS, RANGE, SMALL, SMALL_LENGTH, STEP, TOTAL, pointAt } from "./anatomy";
import { curve, type Vec } from "./curve";
import { FRAG, INSIDE_FRAG, VERT } from "./shaders";
import type { State } from "./timeline";
import { dome, tube } from "./tube";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** 1 on a taenia (one of three bands running the length of the colon), 0 between them */
const taenia = (angle: number) => Math.max(0, Math.cos(angle * 3)) ** 10;

function colonRadius(d: number, angle: number) {
  const s = d + SMALL_LENGTH;
  const narrow = smooth(RANGE.descending[0], RANGE.sigmoid[0], s);
  const inRectum = smooth(RANGE.rectum[0] - 1, RANGE.rectum[0] + 1.5, s);
  const base = mix(mix(RADIUS.colon, RADIUS.sigmoid, narrow), 1.75, inRectum);
  // haustra: soft pouches between ring folds, tied down along the bands
  const depth = mix(mix(0.26, 0.17, narrow), 0.03, inRectum);
  const pouch = Math.abs(Math.sin((d / 1.95) * Math.PI + 0.35 * Math.sin(angle * 1.5 + d * 0.4))) ** 0.55;
  const band = taenia(angle);
  const r = base * (1 - depth * (1 - pouch) * (1 - 0.5 * band) - band * 0.1 * (1 - inRectum));
  const tail = COLON_LENGTH - d;
  return r * dome(d, 2) * mix(0.5, 1, smooth(0, 3.2, tail)) * dome(tail, 0.6);
}

const smallRadius = (d: number, angle: number) => RADIUS.small * (1 + 0.035 * Math.sin(d * 3.1 + Math.sin(angle + d * 0.3) * 0.8)) * mix(1, 0.9, d / SMALL_LENGTH) * dome(d, 0.9);

// The inside passages have centrelines of their own: gentle curves, so nobody feels seasick.
const PASSAGE = {
  jejunum: curve([[0, 0, 0], [0.8, 0.3, -9], [-0.9, -0.3, -19], [0.9, 0.5, -29], [-0.4, 0, -40], [0.5, 0.3, -52]], STEP),
  valve: curve([[0, 0, 0], [0.5, 0.2, -7], [-0.2, 0, -14], [0.1, 0, -19], [0.6, 0.3, -27], [-0.8, 0.8, -38], [0.4, 1.2, -52]], STEP),
};
export type Passage = keyof typeof PASSAGE;
const VALVE_AT = 14;

function jejunumInside(d: number, a: number) {
  const ring = Math.abs(Math.sin(d * 3.0 + 0.7 * Math.sin(a * 2 + d * 0.23) + 0.35 * Math.sin(a * 3 - d * 0.5)));
  return 1.12 - 0.24 * (1 - ring) ** 2.2 * (0.75 + 0.25 * Math.sin(a * 1 + d * 1.3));
}
function valveInside(d: number, a: number) {
  const before = 1.05 - 0.05 * (1 - Math.abs(Math.sin(d * 1.6 + 0.5 * Math.sin(a * 2)))) ** 2;
  const lips = Math.exp(-(((d - VALVE_AT) / 0.9) ** 2));
  const pouch = Math.abs(Math.sin(((d - VALVE_AT) / 3.6) * Math.PI)) ** 0.5;
  const wide = 3 * (1 - 0.3 * (1 - pouch) * (1 - 0.45 * taenia(a)) - 0.12 * taenia(a));
  const r = mix(before, wide, smooth(VALVE_AT + 0.2, VALVE_AT + 3.2, d));
  return r * (1 - lips * (0.52 + 0.1 * Math.cos(a * 2)));
}

function heartTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d")!;
  const halo = g.createRadialGradient(80, 80, 18, 80, 80, 78);
  halo.addColorStop(0, "rgba(255,255,255,1)");
  halo.addColorStop(0.55, "rgba(255,255,255,.82)");
  halo.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = halo;
  g.fillRect(0, 0, 160, 160);
  g.fillStyle = "#1B3A5C";
  g.translate(80, 82);
  g.beginPath();
  g.moveTo(0, 34);
  g.bezierCurveTo(-16, 22, -37, 6, -37, -13);
  g.bezierCurveTo(-37, -35, -9, -38, 0, -18);
  g.bezierCurveTo(9, -38, 37, -35, 37, -13);
  g.bezierCurveTo(37, 6, 16, 22, 0, 34);
  g.fill();
  const texture = new CanvasTexture(c);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Where, in CSS pixels, the model should sit on the canvas. */
export type Frame = { x: number; y: number; width: number; height: number };
export type Look = { crohns: number; uc: number; extent: number; spin: number; time: number; still: boolean };

const FOV = 26;
const TAN = Math.tan((FOV / 2) * (Math.PI / 180));

export function createModel(canvas: HTMLCanvasElement, { low = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 400);
  const outside = new Group();
  scene.add(outside);

  const mid = (r: [number, number], a: number, b: number) => new Vector2(mix(r[0], r[1], a), mix(r[0], r[1], b));
  const uniforms = {
    uTime: { value: 0 },
    uSqueeze: { value: 0.16 },
    uGhost: { value: 0 },
    uFocus: { value: new Vector2(0, TOTAL) },
    uSplit: { value: SMALL_LENGTH },
    uDisease: { value: new Vector2() },
    uExtent: { value: TOTAL },
    uEnd: { value: TOTAL },
    // one patch crosses from the terminal ileum into the caecum, where Crohn's is most often found
    uPatch: { value: [new Vector2(RANGE["terminal-ileum"][0], RANGE.caecum[1]), mid(RANGE.ileum, 0.42, 0.56), mid(RANGE.ileum, 0.74, 0.82), mid(RANGE.jejunum, 0.62, 0.7), mid(RANGE.transverse, 0.3, 0.5)] },
  };

  const neighbours = [
    ...SMALL.filter((_, i) => i % 5 === 0).map((p, i) => ({ p, r: RADIUS.small, s: i * 5 * STEP })),
    ...COLON.filter((_, i) => i % 5 === 0).map((p, i) => ({ p, r: RADIUS.colon, s: SMALL_LENGTH + i * 5 * STEP })),
  ];
  const appendix = curve([[-9, -7.6, 0], [-8.7, -9.2, 0.3], [-9, -10.6, 0.8], [-8, -11.8, 1.1], [-8.2, -13, 0.8]], STEP);
  const parts = [
    tube({ line: SMALL, step: STEP, offset: 0, sides: low ? 14 : 22, radius: smallRadius, neighbours }),
    tube({ line: COLON, step: STEP, offset: SMALL_LENGTH, sides: low ? 28 : 48, radius: colonRadius, neighbours }),
    tube({ line: appendix, step: STEP, offset: SMALL_LENGTH + 1, fixedS: true, sides: 12, radius: (d) => 0.36 * dome((appendix.length - 1) * STEP - d, 0.36) }),
  ];
  const materials = [0, 1, 2].map(
    (pass) =>
      new ShaderMaterial({
        uniforms, vertexShader: VERT, fragmentShader: FRAG, defines: { PASS: pass },
        transparent: pass > 0, depthWrite: pass < 2, colorWrite: pass !== 1, depthFunc: LessEqualDepth,
      }),
  );
  for (const g of parts)
    materials.forEach((m, pass) => {
      const mesh = new Mesh(g, m);
      mesh.renderOrder = pass;
      mesh.frustumCulled = false;
      outside.add(mesh);
    });

  const passages: Partial<Record<Passage, Mesh>> = {};
  const passageMesh = (id: Passage) => {
    if (passages[id]) return passages[id]!;
    const g = tube({ line: PASSAGE[id], step: STEP, offset: 0, sides: low ? 36 : 64, radius: id === "jejunum" ? jejunumInside : valveInside });
    const m = new ShaderMaterial({
      uniforms: { ...uniforms, uSqueeze: { value: 0.05 }, uDisease: { value: new Vector2() }, uSplit: { value: id === "jejunum" ? 999 : VALVE_AT } },
      vertexShader: VERT, fragmentShader: INSIDE_FRAG, side: BackSide,
    });
    const mesh = new Mesh(g, m);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return (passages[id] = mesh);
  };

  const heart = new Sprite(new SpriteMaterial({ map: heartTexture(), depthTest: false, depthWrite: false, transparent: true }));
  heart.renderOrder = 9;
  scene.add(heart);

  let w = 1;
  let h = 1;
  function resize(width: number, height: number, ratio: number) {
    w = Math.max(1, width);
    h = Math.max(1, height);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
  }

  function render(s: State, look: Look, frame: Frame) {
    uniforms.uTime.value = look.time;
    uniforms.uSqueeze.value = look.still ? 0 : 0.16;
    const beat = look.still ? 1 : 1 + 0.09 * Math.sin(look.time * 2.6);
    const inside = s.passage;
    outside.visible = !inside;
    for (const id of Object.keys(PASSAGE) as Passage[]) if (passages[id]) passages[id]!.visible = false;

    if (inside) {
      passageMesh(inside).visible = true;
      const line = PASSAGE[inside];
      const at = (d: number): Vec => {
        const f = Math.max(0, Math.min(line.length - 2, d / STEP));
        const i = Math.floor(f);
        return [0, 1, 2].map((k) => mix(line[i][k], line[i + 1][k], f - i)) as Vec;
      };
      const d = 1.5 + s.progress * 27;
      camera.clearViewOffset();
      camera.fov = w > h ? 62 : 78;
      camera.aspect = w / h;
      camera.near = 0.05;
      camera.position.set(...at(d));
      camera.up.set(0, 1, 0);
      camera.lookAt(...at(d + 5));
      camera.updateProjectionMatrix();
      heart.position.set(...at(d + 7.5));
      heart.scale.setScalar(0.62 * beat);
      heart.visible = true;
      renderer.render(scene, camera);
      return;
    }

    uniforms.uGhost.value = s.ghost;
    uniforms.uFocus.value.set(s.from, s.to);
    uniforms.uDisease.value.set(look.crohns * s.disease, look.uc * s.disease);
    uniforms.uExtent.value = look.extent;

    // fit the wanted height (and a matching width) inside the frame, then slide the view so the
    // model is centred on the frame rather than on the canvas
    const tall = Math.max((s.size * h) / frame.height, (s.size * 0.8 * h) / frame.width);
    const dist = tall / 2 / TAN;
    const az = s.az + look.spin;
    camera.fov = FOV;
    camera.aspect = w / h;
    camera.near = 1;
    camera.position.set(s.x + dist * Math.sin(az) * Math.cos(s.el), s.y + dist * Math.sin(s.el), s.z + dist * Math.cos(az) * Math.cos(s.el));
    camera.up.set(0, 1, 0);
    camera.lookAt(s.x, s.y, s.z);
    camera.setViewOffset(w, h, w / 2 - (frame.x + frame.width / 2), h / 2 - (frame.y + frame.height / 2), w, h);
    camera.updateProjectionMatrix();

    heart.position.set(...pointAt(s.route));
    heart.scale.setScalar(tall * 0.075 * beat * Math.min(1, 900 / h));
    heart.visible = s.heart > 0.02;
    (heart.material as SpriteMaterial).opacity = s.heart;
    renderer.render(scene, camera);
  }

  function dispose() {
    parts.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    for (const m of Object.values(passages)) {
      m.geometry.dispose();
      (m.material as ShaderMaterial).dispose();
    }
    renderer.dispose();
  }
  return { render, resize, dispose, renderer };
}
