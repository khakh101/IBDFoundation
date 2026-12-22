// The journey without Next.js, ready for a WordPress theme: run after `npm run build`.
//   dist/journey/journey.js   mounts itself on every .journey element (load with type="module")
//   dist/journey/journey.css  its styles; the colours and fonts come from site.css
//   dist/journey/index.html   the HTML to paste, in a page that proves the three work alone
import fs from "node:fs";
import { build } from "esbuild";

const out = "dist/journey";
fs.mkdirSync(out, { recursive: true });
await build({
  stdin: { contents: 'import { mountJourney } from "./src/journey"; document.querySelectorAll(".journey").forEach((el) => mountJourney(el, { stills: el.dataset.stills }));', resolveDir: "." },
  entryNames: "journey", entryPoints: undefined, outdir: out, bundle: true, splitting: true, format: "esm", minify: true, target: "es2022",
});
if (fs.existsSync(`${out}/stdin.js`)) fs.renameSync(`${out}/stdin.js`, `${out}/journey.js`);
fs.copyFileSync("src/journey/journey.css", `${out}/journey.css`);
fs.copyFileSync("src/styles/site.css", `${out}/site.css`);
fs.cpSync("public/journey", `${out}/stills`, { recursive: true });
fs.copyFileSync("public/brand/ibd-logo-icon.svg", `${out}/logo.svg`);

const page = fs.readFileSync(".next/server/app/index.html", "utf8");
const from = page.indexOf('<section id="journey"');
const html = page
  .slice(from, page.indexOf('<section class="h-paths"', from))
  .replace('class="journey"', 'class="journey" data-stills="stills"')
  .replaceAll("/journey/opening.webp", "stills/opening.webp")
  .replaceAll("/brand/ibd-logo-icon.svg", "logo.svg");
fs.writeFileSync(`${out}/index.html`, `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>The journey on its own</title>
<link rel="stylesheet" href="site.css">
<link rel="stylesheet" href="journey.css">
<body style="--top:0px">
<main>
${html}
<p id="paths" style="padding:40px">The page goes on here.</p>
</main>
<script type="module" src="journey.js"></script>
`);
console.log(fs.readdirSync(out).map((f) => `${f} ${Math.round(fs.statSync(`${out}/${f}`).size / 1024)} KB`).join("\n"));
