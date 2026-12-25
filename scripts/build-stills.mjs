// Renders the still pictures of the journey from the same model: shown before the 3D view loads,
// and in its place without WebGL or with data saver on. Run after changing the model or cameras.
//   node scripts/build-stills.mjs [--sheet out.png]   (--sheet: one contact sheet, nothing written to public/)
import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import sharp from "sharp";

const root = new URL("..", import.meta.url).pathname;
const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");
const sheet = process.argv.includes("--sheet") ? process.argv[process.argv.indexOf("--sheet") + 1] : null;
const W = 840, H = 1050;

const js = (await build({
  stdin: {
    resolveDir: root, loader: "ts",
    contents: `
      import { createModel } from "./src/journey/model";
      import { createPassage } from "./src/journey/passage-model";
      import { PLACES } from "./src/journey/passage-places";
      import { colitisStart, settled } from "./src/journey/timeline";
      const c = document.createElement("canvas");
      const m = createModel(c);
      m.resize(${W}, ${H}, 1);
      window.shot = (id, mode, spin = 0) => {
        m.render(settled(id), { crohns: +(mode === "crohns"), uc: +(mode === "uc"), extent: colitisStart(0.45), spin, time: 0, still: true }, { x: 0, y: 0, width: ${W}, height: ${H} });
        return c.toDataURL("image/png");
      };
      const p = document.createElement("canvas");
      window.inside = (condition, pane, step) => {
        const view = createPassage(p, condition);
        view.resize(640, 480, 1);
        const full = { x: 0, y: 0, width: 640, height: 480 }, none = { x: 0, y: 0, width: 1, height: 1 };
        view.render(PLACES[condition][step], pane ? [none, full] : [full, none], { time: 0, still: true });
        const url = p.toDataURL("image/png");
        return url;
      };`,
  },
  bundle: true, write: false, format: "iife", minify: true,
})).outputFiles[0].text;

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error("page:", e.message));
page.on("console", (m) => m.type() === "error" && console.error("console:", m.text().slice(0, 600)));
await page.setContent("<body></body>");
await page.addScriptTag({ content: js });

const STOPS = ["duodenum", "jejunum", "ileum", "terminal-ileum", "inside-valve", "caecum", "ascending", "transverse", "descending", "sigmoid", "rectum"];
const shots = [["opening", "opening"], ...STOPS.map((s) => [s, s]), ...["opening", ...STOPS.filter((s) => s !== "inside-valve")].flatMap((s) => ["crohns", "uc"].map((m) => [`${s}-${m}`, s, m])), ["compare-healthy", "compare", "healthy"], ["compare-crohns", "compare", "crohns"], ["compare-uc", "compare", "uc"]];
if (sheet) shots.push(["side", "opening", "", 1.57], ["back", "opening", "", 3.14]);
const out = [];
for (const [name, id, mode, spin] of shots) {
  const url = await page.evaluate(([a, b, c]) => window.shot(a, b, c), [id, mode, spin]);
  out.push([name, Buffer.from(url.split(",")[1], "base64")]);
}
// inside the gut, for the pages about each condition
for (const [name, condition, pane] of [["ileum", "crohns", 0], ["crohns", "crohns", 1], ["colon", "uc", 0], ["uc", "uc", 1], ["mc", "mc", 0]])
  for (let step = 0; step < 4; step++) {
    const url = await page.evaluate(([a, b, c]) => window.inside(a, b, c), [condition, pane, step]);
    out.push([`inside-${name}-${step}`, Buffer.from(url.split(",")[1], "base64")]);
  }
await browser.close();

if (sheet) {
  const cols = 6, w = 300, h = 375;
  const tiles = await Promise.all(out.map(async ([, b], i) => ({ input: await sharp(b).flatten({ background: "#FAF7F5" }).resize(w, h).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h })));
  await sharp({ create: { width: cols * w, height: Math.ceil(out.length / cols) * h, channels: 3, background: "#FAF7F5" } }).composite(tiles).png().toFile(sheet);
} else {
  fs.mkdirSync(`${root}/public/journey`, { recursive: true });
  let total = 0;
  for (const [name, b] of out) total += (await sharp(b).webp({ quality: 78, alphaQuality: 80 }).toFile(`${root}/public/journey/${name}.webp`)).size;
  console.log(`${out.length} stills, ${Math.round(total / 1024)} KB`);
}
