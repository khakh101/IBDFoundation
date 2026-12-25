// mountJourney() brings the journey's HTML to life. No framework: the same markup and this script
// work in the Next.js app and in a WordPress theme (npm run build:journey bundles it).
import type { createModel, Look } from "./model";
import { calmMotion } from "./motion";
import { mountNotebook, type Account } from "./notebook";
import { buildTimeline, colitisStart, sample, settled, type State, type Timeline } from "./timeline";

type Mode = "healthy" | "crohns" | "uc" | "mc";
/** width and height of ibd-logo-icon.svg */
const LOGO = [2280, 3072];

export type JourneyOptions = {
  /** folder holding the still pictures made by scripts/build-stills.mjs */
  stills?: string;
  /** use the still pictures even where 3D would work */
  noWebGL?: boolean;
  /** opens the question list of a logged-in member */
  account?: () => Promise<Account | null>;
};

export function mountJourney(root: HTMLElement, options: JourneyOptions = {}) {
  const off = new AbortController();
  const { signal } = off;
  const find = <T extends Element>(q: string) => root.querySelector<T>(q)!;
  const canvas = find<HTMLCanvasElement>("[data-j-canvas]");
  const still = find<HTMLImageElement>("[data-j-still]");
  const frameEl = find<HTMLElement>("[data-j-frame]");
  const veil = find<HTMLElement>("[data-j-veil]");
  const logo = find<HTMLElement>("[data-j-logo]");
  const reading = find<HTMLElement>("[data-j-distance]");
  const ofTotal = find<HTMLElement>("[data-j-total]");
  const pauseBtn = find<HTMLButtonElement>("[data-j-pause]");
  const compare = find<HTMLElement>("[data-j-compare]");
  const slider = find<HTMLInputElement>("[data-j-extent]");
  const scenes = [...root.querySelectorAll<HTMLElement>("[data-scene]")];
  const links = [...root.querySelectorAll<HTMLAnchorElement>("[data-j-rail] a")];
  const ids = scenes.map((s) => s.dataset.scene!);
  const folder = options.stills ?? "/journey";

  const motion = calmMotion();
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const low = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3;
  const flat = options.noWebGL || nav.connection?.saveData || !canTry3D();

  const notebook = mountNotebook(root, options.account);
  let model: ReturnType<typeof createModel> | null = null;
  let tl: Timeline;
  let state: State;
  let frame = { x: 0, y: 0, width: 1, height: 1 };
  let mark = frame;
  let mode: Mode = "healthy";
  const look: Look = { crohns: 0, uc: 0, extent: colitisStart(0.45), spin: 0, time: 0, still: motion.matches };
  let paused = false;
  let dirty = true;
  let visible = false;
  let shown = -1;
  let raf = 0;
  let last = 0;
  let ratio = Math.min(window.devicePixelRatio || 1, low ? 1.25 : 2);
  let slow = 0;
  let dead = false;

  const quiet = () => paused || motion.matches;

  // ── distance along the bowel, from the real lengths in the page ──────────────
  const metres = scenes.map((s) => Number(s.dataset.metres ?? 0));
  const whole = metres.reduce((a, b) => a + b, 0);
  function distance(y: number) {
    let sum = 0;
    for (let i = 0; i < scenes.length; i++) {
      const span = Math.max(1, tl.heights[i] - tl.view * 0.5);
      sum += metres[i] * Math.max(0, Math.min(1, (y - tl.tops[i] + tl.view * 0.25) / span));
    }
    return sum;
  }

  function measure() {
    const y = window.scrollY;
    const boxes = scenes.map((s) => s.getBoundingClientRect());
    tl = buildTimeline(ids, boxes.map((b) => b.top + y), boxes.map((b) => b.height), window.innerHeight);
    const c = canvas.getBoundingClientRect();
    const f = frameEl.getBoundingClientRect();
    frame = { x: f.left - c.left, y: f.top - c.top, width: Math.max(1, f.width), height: Math.max(1, f.height) };
    // the logo keeps its shape inside its box, so work out where the picture itself lands
    const l = logo.firstElementChild!.getBoundingClientRect();
    const high = Math.max(1, Math.min(l.height, (l.width * LOGO[1]) / LOGO[0]));
    const wide = (high * LOGO[0]) / LOGO[1];
    mark = { x: l.left - c.left + (l.width - wide) / 2, y: l.top - c.top + (l.height - high) / 2, width: wide, height: high };
    model?.resize(c.width, c.height, ratio);
    update();
  }

  function update() {
    const y = window.scrollY;
    const s = sample(tl, y);
    // without motion, each scene is a still view: no flight between them
    state = motion.matches ? { ...settled(ids[s.section]), section: s.section } : s;
    if (motion.matches && ids[s.section] === "home") state = { ...state, morph: 1 };
    dirty = true;
    veil.style.opacity = String(motion.matches || flat ? 0 : state.veil);
    // the bowel has taken the logo's exact shape by now, so the drawn logo can settle over it
    const drawn = Math.max(0, Math.min(1, (state.morph - 0.9) / 0.08));
    logo.style.opacity = String(drawn);
    canvas.style.opacity = String(Math.max(0, Math.min(1, (1 - state.morph) / 0.02)));
    frameEl.style.opacity = String(1 - drawn);
    if (s.section !== shown) {
      shown = s.section;
      const id = ids[shown];
      root.dataset.at = id;
      root.toggleAttribute("data-inside", id.startsWith("inside-"));
      const active = scenes[shown].dataset.stop ?? id;
      links.forEach((a) => {
        if (a.dataset.to === active) a.setAttribute("aria-current", "step");
        else a.removeAttribute("aria-current");
      });
      if (flat) picture();
    }
    const total = Math.round(whole);
    const d = (distance(y) / whole) * total;
    reading.textContent = d < 1 ? `${Math.round((d * 100) / 5) * 5} cm` : `${d.toFixed(1)} m`;
    ofTotal.textContent = ` of about ${total} m`;
  }

  const picture = () => {
    const id = ids[Math.max(0, shown)];
    still.src = `${folder}/${id === "compare" ? `compare-${mode === "mc" ? "healthy" : mode}` : id === "home" ? "compare-healthy" : id.startsWith("inside-") || mode === "healthy" || mode === "mc" ? id : `${id}-${mode}`}.webp`;
  };

  // ── drawing ─────────────────────────────────────────────────────────────────
  function tick(now: number) {
    raf = 0;
    if (dead || !visible || document.hidden || !model) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const want = { crohns: +(mode === "crohns"), uc: +(mode === "uc") };
    const step = quiet() ? 1 : 1 - Math.exp(-dt * 6);
    for (const k of ["crohns", "uc"] as const)
      if (look[k] !== want[k]) {
        look[k] = Math.abs(want[k] - look[k]) < 0.004 ? want[k] : look[k] + (want[k] - look[k]) * step;
        dirty = true;
      }
    if (!grabbed && look.spin) {
      look.spin = quiet() || Math.abs(look.spin) < 0.002 ? 0 : look.spin * Math.exp(-dt * 2.2);
      dirty = true;
    }
    look.still = quiet();
    if (!look.still) look.time += dt;
    if (dirty || !look.still) {
      model.render(state, look, frame, mark);
      dirty = false;
      // if this device cannot keep up, draw fewer pixels rather than fewer frames
      slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 20 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.35);
        slow = 0;
        measure();
      }
    }
    raf = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (!raf && model && visible) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  async function start() {
    if (model || dead || flat) return;
    try {
      const { createModel } = await import("./model");
      if (dead) return;
      model = createModel(canvas, { low });
      measure();
      model.render(state, look, frame, mark);
      root.dataset.live = "";
      wake();
    } catch {
      root.dataset.flat = "";
      picture();
    }
  }

  // ── turning the model by hand ───────────────────────────────────────────────
  let grabbed: { id: number; x: number; from: number } | null = null;
  const stage = find<HTMLElement>("[data-j-stage]");
  stage.addEventListener("pointerdown", (e) => {
    if (!model || state.passage) return;
    grabbed = { id: e.pointerId, x: e.clientX, from: look.spin };
    stage.setPointerCapture(e.pointerId);
  }, { signal });
  stage.addEventListener("pointermove", (e) => {
    if (grabbed?.id !== e.pointerId) return;
    look.spin = Math.max(-1.9, Math.min(1.9, grabbed.from - (e.clientX - grabbed.x) * 0.006));
    dirty = true;
  }, { signal });
  for (const end of ["pointerup", "pointercancel"] as const) stage.addEventListener(end, () => (grabbed = null), { signal });

  // ── controls ────────────────────────────────────────────────────────────────
  function goTo(id: string) {
    const i = scenes.findIndex((s) => s.id === id);
    const el = scenes[i] ?? document.getElementById(id);
    if (!el) return;
    const y = i >= 0 ? tl.tops[i] + Math.max(0, tl.heights[i] - tl.view) * 0.3 : el.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: y, behavior: motion.matches ? "auto" : "smooth" });
    const target = el.querySelector<HTMLElement>("h1,h2") ?? el;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  root.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a[data-j-go]");
    if (!a) return;
    e.preventDefault();
    goTo(a.hash.slice(1));
  }, { signal });
  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.firstElementChild!.textContent = paused ? "Play" : "Pause";
  }, { signal });
  root.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === "j-type") compare.dataset.type = t.value;
    if (t.name !== "j-mode") return;
    mode = t.value as Mode;
    root.dataset.mode = mode;
    dirty = true;
    if (flat) picture();
  }, { signal });
  slider.addEventListener("input", () => {
    look.extent = colitisStart(Number(slider.value) / 100);
    dirty = true;
  }, { signal });

  // ── starting and stopping ───────────────────────────────────────────────────
  measure();
  const sizes = new ResizeObserver(measure);
  sizes.observe(root);
  sizes.observe(frameEl);
  window.addEventListener("scroll", update, { passive: true, signal });
  window.addEventListener("resize", measure, { signal });
  document.addEventListener("visibilitychange", wake, { signal });
  motion.onChange(update, signal);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    delete root.dataset.live;
    model = null;
  }, { signal });

  if (flat) {
    root.dataset.flat = "";
    picture();
  }
  // Load the 3D code only once the page itself is done. On touch devices wait for the first touch
  // or scroll too: the still picture shows the same view until then.
  let asked = false;
  const load = () => {
    if (asked) return;
    asked = true;
    if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 1500 });
    else setTimeout(start, 300);
  };
  const ready = () => {
    if (!visible) return;
    if (window.matchMedia("(pointer: coarse)").matches && window.scrollY < 10)
      for (const e of ["pointerdown", "scroll", "keydown"]) window.addEventListener(e, load, { once: true, passive: true, signal });
    else load();
  };
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      if (document.readyState === "complete") ready();
      else window.addEventListener("load", ready, { once: true, signal });
      wake();
    }
  }, { rootMargin: "20% 0px" });
  seen.observe(root);

  return {
    destroy() {
      dead = true;
      off.abort();
      notebook.destroy();
      sizes.disconnect();
      seen.disconnect();
      cancelAnimationFrame(raf);
      model?.dispose();
    },
  };
}

function canTry3D() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export { mountNotebook };
