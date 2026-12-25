import "server-only";
import fs from "node:fs";
import path from "node:path";
import data from "../../content/leaflets/leaflets.json";
import built from "../../content/leaflets/pdf/built.json";
import { approved } from "./approvals";
import { SITE_LIVE } from "./review";
import { textNow } from "./reviews";

const pages: Record<string, number> = built.pages;
const pick = ({ file, title, text }: { file: string; title: string; text: string }) => ({ file, title, text, pages: pages[file] });

/** The files no doctor has approved yet. */
export async function draftLeaflets(): Promise<string[]> {
  if (SITE_LIVE) return [];
  const done = await approved(Object.keys(pages).map((f) => textNow(`leaflet/${f}`)));
  return Object.keys(pages).filter((f) => !done.has(`leaflet/${f}`));
}
export const LEAFLETS = [
  { title: "Leaflets", text: "Two pages each, with the medicines, the danger signs, and room for your consultant and IBD nurse.", items: data.leaflets.map(pick) },
  { title: "Charts and sheets", text: "To fill in at home and take to your appointment.", items: data.sheets.map(pick) },
];

/** The file, or null when there is none with this name. Once approved, the copy without "Draft" at its foot. */
export async function leaflet(name: string) {
  const file = name.replace(/\.pdf$/, "");
  if (!Object.hasOwn(pages, file)) return null;
  const draft = (await draftLeaflets()).includes(file);
  return fs.readFileSync(path.join(process.cwd(), "content/leaflets/pdf", draft ? "" : "approved", `${file}.pdf`));
}
