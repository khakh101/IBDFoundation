// Medical text needs a source and a named human reviewer before the site goes live.
//   node scripts/check-review.mjs          lists what is waiting; fails only when SITE_LIVE=1
import fs from "node:fs";
import matter from "gray-matter";

const waiting = [];
const need = (where, { source, status }) => {
  if (status !== "reviewed") waiting.push(`${where}: not reviewed`);
  if (!source) waiting.push(`${where}: no source`);
};

const j = JSON.parse(fs.readFileSync("content/journey.json", "utf8"));
for (const s of j.stops) for (const k of ["does", "ibd", "answer"]) need(`journey / ${s.id} / ${k}`, s[k]);
for (const s of j.stops) for (const [k, v] of Object.entries(s.here)) need(`journey / ${s.id} / ${k}`, v);
for (const [k, v] of [...Object.entries(j.inside), ...Object.entries(j.compare)]) need(`journey / ${k}`, v);

for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync("content/passages.json", "utf8")))) need(`inside the gut / ${k}`, v);
for (const [f, v] of Object.entries(JSON.parse(fs.readFileSync("content/review.json", "utf8")))) need(`content/${f}`, v);

for (const f of ["medicines", "nutrients"]) {
  const { sources, status } = JSON.parse(fs.readFileSync(`content/${f}.json`, "utf8"));
  need(`members / ${f}`, { source: sources?.length, status });
}

const { leaflets, sheets, status } = JSON.parse(fs.readFileSync("content/leaflets/leaflets.json", "utf8"));
for (const l of [...leaflets, ...sheets]) need(`leaflet / ${l.file}`, { source: l.sources?.length, status });

for (const f of fs.readdirSync("content/pages", { recursive: true }).filter((f) => f.endsWith(".md"))) {
  const { data } = matter(fs.readFileSync(`content/pages/${f}`, "utf8"));
  if (!data.title || !data.lead) throw new Error(`${f}: needs a title and a lead`);
  if (!data.medical) continue;
  need(f, { source: data.sources?.length, status: data.status });
  if (data.status === "reviewed" && !(data.reviewer && data.reviewedOn)) waiting.push(`${f}: reviewed, but no reviewer and date`);
}

console.log(`Medical review: ${waiting.length} open point(s).`);
if (process.env.SITE_LIVE === "1" && waiting.length) {
  console.error(waiting.join("\n") + "\n\nSITE_LIVE=1, but medical text is still waiting. Not building.");
  process.exit(1);
}
if (process.argv.includes("--list")) console.log(waiting.join("\n"));
