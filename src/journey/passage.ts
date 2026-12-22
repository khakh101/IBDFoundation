// Runs the "inside the gut" comparison on the pages about each condition.
import type { Condition, createPassage } from "./passage-model";
import { PLACES } from "./passage-places";

export function mountPassage(root: HTMLElement, stills = "/journey") {
  const off = new AbortController();
  const { signal } = off;
  const condition = root.dataset.passage as Condition;
  const places = PLACES[condition];
  const canvas = root.querySelector("canvas")!;
  const panes = [...root.querySelectorAll<HTMLElement>("[data-pane]")];
  const slider = root.querySelector<HTMLInputElement>("input[type=range]")!;
  const play = root.querySelector<HTMLButtonElement>("[data-play]")!;
  const steps = [...root.querySelectorAll<HTMLButtonElement>("[data-step]")];
  const notes = [...root.querySelectorAll<HTMLElement>("[data-note]")];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  let model: ReturnType<typeof createPassage> | null = null;
  let d = places[0];
  let to = d;
  let playing = false;
  let hold = 0;
  let visible = false;
  let raf = 0;
  let last = 0;
  let time = 0;
  let dead = false;
  let shown = -1;
  let boxes: { x: number; y: number; width: number; height: number }[] = [];

  const kinds = { crohns: ["ileum", "crohns"], uc: ["colon", "uc"], mc: ["mc", "mc"] }[condition];
  function show(i: number) {
    if (i === shown) return;
    shown = i;
    steps.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    notes.forEach((n) => (n.hidden = Number(n.dataset.note) !== i));
    if (!model) panes.forEach((p, k) => (p.querySelector("img")!.src = `${stills}/inside-${kinds[k]}-${i}.webp`));
  }
  function place() {
    let near = 0;
    places.forEach((p, i) => d >= p - 1.2 && (near = i));
    show(near);
    slider.value = String(Math.round(((d - places[0]) / (places[3] - places[0])) * 100));
    slider.setAttribute("aria-valuetext", steps[near].textContent!);
  }
  function measure() {
    const c = canvas.getBoundingClientRect();
    boxes = panes.map((p) => {
      const b = p.getBoundingClientRect();
      return { x: b.left - c.left, y: b.top - c.top, width: Math.max(1, b.width), height: Math.max(1, b.height) };
    });
    model?.resize(c.width, c.height, Math.min(window.devicePixelRatio || 1, 1.75));
  }
  function setPlaying(on: boolean) {
    playing = on;
    play.textContent = on ? "Pause" : "Play";
    wake();
  }
  function tick(now: number) {
    raf = 0;
    if (dead || !visible || document.hidden) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const still = motion.matches;
    if (playing) {
      if (hold > 0) hold -= dt;
      else {
        const next = places.find((p) => p > d + 0.01);
        if (next === undefined) setPlaying(false);
        else {
          d = Math.min(next, d + dt * 1.7);
          to = d;
          if (d === next) hold = 3.2;
        }
      }
    } else d = still || !model || Math.abs(to - d) < 0.01 ? to : d + (to - d) * (1 - Math.exp(-dt * 4));
    if (!still) time += dt;
    place();
    model?.render(d, [boxes[0], boxes[1]], { time, still });
    if (playing || d !== to || (model && !still)) raf = requestAnimationFrame(tick);
  }
  function wake() {
    if (raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  const go = (x: number) => {
    setPlaying(false);
    to = x;
    wake();
  };

  play.addEventListener("click", () => {
    if (!playing && d >= places[3] - 0.05) d = to = places[0];
    hold = 0;
    setPlaying(!playing);
  }, { signal });
  slider.addEventListener("input", () => {
    setPlaying(false);
    d = to = places[0] + (Number(slider.value) / 100) * (places[3] - places[0]);
    wake();
  }, { signal });
  steps.forEach((b, i) => b.addEventListener("click", () => go(places[i]), { signal }));
  document.addEventListener("visibilitychange", wake, { signal });
  motion.addEventListener("change", wake, { signal });
  const drop = () => {
    delete root.dataset.live;
    model = null;
    shown = -1;
    place();
  };
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    drop();
  }, { signal });

  const sizes = new ResizeObserver(() => {
    measure();
    wake();
  });
  sizes.observe(root);
  let asked = false;
  async function start() {
    asked = true;
    try {
      if (nav.connection?.saveData || !document.createElement("canvas").getContext("webgl2")) return;
      const { createPassage } = await import("./passage-model");
      if (dead) return;
      model = createPassage(canvas, condition, { low: (navigator.hardwareConcurrency ?? 8) <= 4 });
      measure();
      model.render(d, [boxes[0], boxes[1]], { time, still: true });
      root.dataset.live = "";
      wake();
    } catch {
      drop();
    }
  }
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) return;
    if (!asked) start();
    wake();
  }, { rootMargin: "25% 0px" });
  seen.observe(root);
  root.dataset.ready = "";
  measure();
  place();

  return () => {
    dead = true;
    off.abort();
    sizes.disconnect();
    seen.disconnect();
    cancelAnimationFrame(raf);
    model?.dispose();
  };
}
