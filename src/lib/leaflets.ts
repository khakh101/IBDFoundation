import "server-only";
import fs from "node:fs";
import path from "node:path";
import data from "../../content/leaflets/leaflets.json";
import built from "../../content/leaflets/pdf/built.json";

const pages: Record<string, number> = built.pages;
const pick = ({ file, title, text }: { file: string; title: string; text: string }) => ({ file, title, text, pages: pages[file] });

export const LEAFLET_STATUS = data.status;
export const LEAFLETS = [
  { title: "Leaflets", text: "Two pages each, with the medicines, the danger signs, and room for your consultant and IBD nurse.", items: data.leaflets.map(pick) },
  { title: "Charts and sheets", text: "To fill in at home and take to your appointment.", items: data.sheets.map(pick) },
];

/** The file, or null when there is none with this name. */
export function leaflet(name: string) {
  const file = name.replace(/\.pdf$/, "");
  return Object.hasOwn(pages, file) ? fs.readFileSync(path.join(process.cwd(), "content/leaflets/pdf", `${file}.pdf`)) : null;
}
