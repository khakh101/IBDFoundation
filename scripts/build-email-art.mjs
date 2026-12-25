// Draws the pictures of our emails from the same drawings as the site, because mail programs show no SVG,
// and writes the login emails that are pasted into Supabase. Run it after changing Crowd.tsx, KitArt.tsx or email.ts:
//   npm run build:email
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { build } = await import("esbuild");
const { chromium } = require("@playwright/test");
const sharp = require("sharp");

const root = new URL("..", import.meta.url).pathname;
const out = `${root}public/brand/email/`;
const code = `
  import { renderToStaticMarkup as html } from "react-dom/server";
  import { NextCrowd } from "./src/components/Crowd";
  import { Art } from "./src/components/KitArt";
  export { shell, button, P } from "./src/lib/email";
  export const crowd = (you, view) => html(<NextCrowd label="" you={you} view={view} />);
  export const art = (name) => html(<Art name={name} />);`;
const js = (await build({ stdin: { contents: code, resolveDir: root, loader: "tsx" }, bundle: true, write: false, format: "cjs", platform: "node", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' } })).outputFiles[0].text;
const mod = { exports: {} };
new Function("module", "exports", "require", js)(mod, mod.exports, require);
const { crowd, art, shell, button, P } = mod.exports;

const css = fs.readFileSync(`${root}src/styles/site.css`, "utf8");
const nunito = fs.readFileSync(`${root}node_modules/@fontsource/nunito/files/nunito-latin-800-normal.woff2`).toString("base64");
const logo = fs.readFileSync(`${root}public/brand/ibd-logo-lockup.svg`).toString("base64");
const VIEW = "230 0 780 232";
const pictures = {
  bunting: [600, 54, '<div class="h-involved" style="margin:0;height:54px"></div>'],
  welcome: [600, 178, crowd(undefined, VIEW)],
  renew: [600, 178, crowd("Your place", VIEW)],
  news: [600, 110, crowd(undefined, "0 6 1240 227")],
  logo: [112, 58, `<img src="data:image/svg+xml;base64,${logo}" width="112" height="58">`],
};
for (const name of ["packs", "booklets", "diary", "chat", "events", "phone"]) pictures[name] = [56, 56, art(name)];

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
const page = await browser.newPage({ deviceScaleFactor: 2 });
fs.mkdirSync(out, { recursive: true });
for (const [name, [w, h, inner]] of Object.entries(pictures)) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<style>${css}@font-face{font-family:N8;src:url(data:font/woff2;base64,${nunito})}:root{--font-head:N8}body{margin:0;background:#FDECEF;overflow:hidden}svg,.next-crowd{display:block;width:100%;height:${h}px;margin:0;-webkit-mask:none;mask:none}img{display:block}</style>${inner}`);
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot()).png({ palette: true, quality: 90 }).toFile(`${out}${name}.png`);
}
await browser.close();

// the two emails of the login. Supabase fills in what is in the curly brackets
for (const [file, first] of [["confirm-signup", "Welcome. Choose a password to open your account."], ["magic-link", "You asked for a link to choose a password."]])
  fs.writeFileSync(
    `${root}docs/emails/${file}.html`,
    `<!-- Subject: Choose your password -->\n${shell({
      base: "https://ibdfoundation.com", title: "Choose your password", peek: first,
      inner: `<p style="${P}">${first}</p>${button("{{ .SiteURL }}/sign-in/password?key={{ .TokenHash }}", "Choose my password")}<p style="${P}">The button works once and for a limited time. If it has run out, ask for a new link on the login page.</p>`,
      end: "If you did not ask for this, you can ignore this email. Nothing changes until the button is used.",
    })}\n`,
  );
console.log(fs.readdirSync(out).map((f) => `${f} ${Math.round(fs.statSync(out + f).size / 1024)} KB`).join(", "));
