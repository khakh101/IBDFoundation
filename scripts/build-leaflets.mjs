// Makes the free leaflets and charts as PDFs people can type into, from content/leaflets/leaflets.json
// and scripts/leaflets/. Run it after changing either, and commit the PDFs.
//   node scripts/build-leaflets.mjs            writes content/leaflets/pdf/
//   node scripts/build-leaflets.mjs --check    fails when the PDFs are older than their text
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";

const root = new URL("..", import.meta.url).pathname;
const out = `${root}content/leaflets/pdf/`;
const hash = createHash("sha256");
for (const f of ["content/leaflets/leaflets.json", "scripts/leaflets/sheets.tsx", "scripts/leaflets/print.css"]) hash.update(fs.readFileSync(root + f, "utf8").replaceAll("\r", ""));
const key = hash.digest("hex").slice(0, 16);

if (process.argv.includes("--check")) {
  if (JSON.parse(fs.readFileSync(`${out}built.json`, "utf8")).key !== key) {
    console.error("The leaflets changed but their PDFs did not. Run: npm run build:leaflets");
    process.exit(1);
  }
  process.exit(0);
}

const require = createRequire(import.meta.url);
const { build } = await import("esbuild");
const { chromium } = require("@playwright/test");
const { PDFDocument, PDFHexString, PDFName, rgb } = require("pdf-lib");
const uri = (f, type) => `data:${type};base64,${fs.readFileSync(root + f).toString("base64")}`;

const js = (await build({ entryPoints: [`${root}scripts/leaflets/sheets.tsx`], bundle: true, write: false, format: "cjs", platform: "node", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' } })).outputFiles[0].text;
const mod = { exports: {} };
new Function("module", "exports", "require", js)(mod, mod.exports, require);
const face = (family, weight) => `@font-face{font-family:${family};font-weight:${weight};src:url(${uri(`node_modules/@fontsource/${family.toLowerCase()}/files/${family.toLowerCase()}-latin-${weight}-normal.woff2`, "font/woff2")})}`;
const css = [face("Inter", 400), face("Inter", 600), face("Inter", 700), face("Nunito", 700), face("Nunito", 800), fs.readFileSync(`${root}scripts/leaflets/print.css`, "utf8")].join("\n");
const logo = uri("public/brand/ibd-logo-lockup.svg", "image/svg+xml");

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage();
await page.emulateMedia({ media: "print" });
fs.mkdirSync(`${out}approved`, { recursive: true });
const pages = {};
const DRAFT = "Draft, awaiting medical review. ";
// each one twice: with the draft note, and for when a doctor has approved it on the team desk
for (const { file, title, html, dir } of mod.exports.all.flatMap((l) => [{ ...l, dir: "" }, { ...l, dir: "approved/", html: l.html.replaceAll(DRAFT, "") }])) {
  await page.setContent(`<!doctype html><html lang="en-GB"><title>${title}</title><style>${css}</style><body>${html.replaceAll('src="logo"', `src="${logo}"`)}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const { boxes, over } = await page.evaluate(() => {
    const sheets = [...document.querySelectorAll(".sheet")];
    return {
      over: sheets.filter((s) => { const m = s.querySelector("main"); return m.scrollHeight > m.clientHeight + 1 || [...m.querySelectorAll("*")].some((e) => e.getBoundingClientRect().right > s.getBoundingClientRect().right); }).map((s) => sheets.indexOf(s) + 1),
      boxes: [...document.querySelectorAll("[data-f],[data-c]")].map((e) => {
        const s = e.closest(".sheet"), a = s.getBoundingClientRect(), b = e.getBoundingClientRect();
        return { page: sheets.indexOf(s), name: e.dataset.f ?? e.dataset.c, tick: !!e.dataset.c, area: b.height > 34, x: b.x - a.x, y: b.y - a.y, w: b.width, h: b.height };
      }),
    };
  });
  if (over.length) throw new Error(`${file}: too much text on page ${over.join(", ")}`);
  const doc = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true }));
  const form = doc.getForm(), made = new Map();
  for (const b of boxes) {
    const p = doc.getPage(b.page), id = b.name.replaceAll(".", "");
    const at = { x: b.x * 0.75 + 1, y: p.getHeight() - (b.y + b.h) * 0.75 + 1, width: b.w * 0.75 - 2, height: b.h * 0.75 - 2, borderWidth: 0 };
    let field = made.get(id);
    if (!field) {
      field = b.tick ? form.createCheckBox(id) : form.createTextField(id);
      if (b.area) field.enableMultiline();
      field.acroField.dict.set(PDFName.of("TU"), PDFHexString.fromText(b.name)); // read out by screen readers
      made.set(id, field);
    }
    field.addToPage(p, { ...at, backgroundColor: undefined, borderColor: undefined, textColor: rgb(0.1, 0.18, 0.28) });
    if (!b.tick) field.setFontSize(9);
  }
  doc.setTitle(title, { showInWindowTitleBar: true });
  doc.setAuthor("IBD Foundation");
  doc.setProducer("IBD Foundation");
  doc.setCreator("ibdfoundation.com");
  pages[file] = doc.getPageCount();
  fs.writeFileSync(`${out}${dir}${file}.pdf`, await doc.save());
}
await browser.close();
fs.writeFileSync(`${out}built.json`, JSON.stringify({ key, pages }, null, 2) + "\n");
console.log(Object.entries(pages).map(([f, n]) => `${f}: ${n} page(s), ${Math.round(fs.statSync(`${out}${f}.pdf`).size / 1024)} KB`).join("\n"));
