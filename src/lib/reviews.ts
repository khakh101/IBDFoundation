import "server-only";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import days from "../../content/days.json";
import faq from "../../content/faq.json";
import glossary from "../../content/glossary.json";
import journey from "../../content/journey.json";
import leaflets from "../../content/leaflets/leaflets.json";
import built from "../../content/leaflets/pdf/built.json";
import medicines from "../../content/medicines.json";
import nutrients from "../../content/nutrients.json";
import passages from "../../content/passages.json";
import { PAGES } from "./navigation";
import type { account } from "./pro";
import type { Item, Review, State } from "./review-state";

type Db = NonNullable<Awaited<ReturnType<typeof account>>>["db"];

/** Changes when the text changes, not when its review is noted. */
const print = (x: unknown) => createHash("sha256").update(JSON.stringify(x, (k, v) => (["status", "reviewer", "reviewedOn"].includes(k) ? undefined : v)).replaceAll("\\r", "")).digest("hex").slice(0, 16);

const TEXTS: [string, string, string | undefined, unknown][] = [
  ["journey", "The journey through the bowel", "/#journey", journey],
  ["passages", "Inside the gut: the texts of the journey", "/#journey", passages],
  ["days", "The first 30 days, week by week", "/support/first-30-days", days],
  ["glossary", "Glossary", "/learn/glossary", glossary],
  ["faq", "Questions and answers", "/faq", faq],
  ["medicines", "How to take my medicines (members)", undefined, medicines],
  ["nutrients", "Foods and vitamins (members)", undefined, nutrients],
];
/** texts from other files that a page shows inside it: whoever approves the page approves them too */
const INSIDE: [RegExp, unknown][] = [
  [/^widget: days$/m, days],
  [/^widget: glossary$/m, glossary],
  [/^widget: faq$/m, faq],
  [/^\[\[inside-/m, passages],
];

const read = (file: string) => {
  const at = path.join(process.cwd(), file);
  return fs.existsSync(at) ? fs.readFileSync(at, "utf8").replaceAll("\r", "") : null;
};
const versionOfPage = (raw: string) => {
  const { data, content } = matter(raw);
  return print([data, content, ...INSIDE.filter(([mark]) => mark.test(raw)).map(([, text]) => text)]);
};
// the wording of the BMI tool is in its code
const bmi = () => print(read("src/components/tools/Bmi.tsx"));

/** One text as it stands now, for asking whether it is approved. */
export function textNow(key: string) {
  const text = TEXTS.find((t) => `text/${t[0]}` === key), leaflet = leafletOf(key);
  const raw = text || leaflet || key === "text/bmi" ? null : read(`content/pages/${key}.md`);
  return { key, version: text ? print(text[3]) : leaflet ? versionOfLeaflet(leaflet) : key === "text/bmi" ? bmi() : raw ? versionOfPage(raw) : "" };
}
export const bookNow = (slug: string, body: string) => ({ key: `library/${slug}`, version: print(matter(body)) });
/* part of their words is in the layout, which the key of the build covers */
const versionOfLeaflet = (l: unknown) => print([l, built.key]);

export const textOf = (key: string) => TEXTS.find((t) => `text/${t[0]}` === key)?.[3];
export const leafletOf = (key: string) => [...leaflets.leaflets, ...leaflets.sheets].find((l) => `leaflet/${l.file}` === key);

/** Everything medical that a doctor has to check, in the order of the site. */
export async function toReview(db: Db): Promise<Item[]> {
  const pages = PAGES.flatMap((p) => {
    const raw = read(`content/pages${p.href}.md`);
    if (!raw) return []; // a page made in code, such as the login
    const { data } = matter(raw);
    return data.medical ? [{ key: p.href.slice(1), group: "Pages", title: data.title as string, href: p.href, version: versionOfPage(raw) }] : [];
  });
  const { data: books } = await db.from("pro_pages").select("slug,title,body").order("place");
  return [
    ...pages.filter((p, i) => pages.findIndex((x) => x.key === p.key) === i),
    ...TEXTS.map(([key, title, href, data]) => ({ key: `text/${key}`, group: "Tools and longer texts", title, href, version: print(data) })),
    { group: "Tools and longer texts", title: "BMI and weight tracker (members)", ...textNow("text/bmi") },
    ...[...leaflets.leaflets, ...leaflets.sheets].map((l) => ({ key: `leaflet/${l.file}`, group: "Leaflets and charts", title: l.title, href: `/leaflets/${l.file}.pdf`, version: versionOfLeaflet(l) })),
    ...(books ?? []).map((b) => ({ group: "Professional library", title: b.title as string, ...bookNow(b.slug, b.body) })),
  ];
}

export const allReviews = async (db: Db) =>
  ((await db.from("page_reviews").select("id,page,title,version,verdict,comment,links,wording_only,reviewer,gmc,trusted,handled,created_at").order("created_at", { ascending: false }).limit(3000)).data ?? []) as Review[];
export type { Item, Review, State };
