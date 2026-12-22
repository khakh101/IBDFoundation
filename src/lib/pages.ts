import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

export type Page = {
  title: string;
  lead: string;
  medical?: boolean;
  status?: "needs-review" | "reviewed";
  reviewer?: string;
  reviewedOn?: string;
  sources?: { title: string; url: string }[];
  /** something interactive below the text */
  form?: string;
  widget?: "planner";
  related?: string[];
  html: string;
  headings: { id: string; text: string }[];
};

const slugify = (s: string) => s.toLowerCase().replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A page written in content/pages, or null. The text is ours, so its HTML is trusted. */
export function readPage(href: string): Page | null {
  const file = path.join(process.cwd(), "content/pages", `${href.slice(1)}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const headings: Page["headings"] = [];
  const html = (marked.parse(content, { async: false }) as string).replace(/<h2>(.*?)<\/h2>/g, (_, text: string) => {
    const id = slugify(text);
    headings.push({ id, text });
    return `<h2 id="${id}">${text}</h2>`;
  });
  return { ...(data as Omit<Page, "html" | "headings">), html, headings };
}
