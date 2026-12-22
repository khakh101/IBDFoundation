import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { annotate, type Entry } from "./glossary";
import type { Score } from "./score";

export type Page = {
  title: string;
  lead: string;
  medical?: boolean;
  status?: "needs-review" | "reviewed";
  reviewer?: string;
  reviewedOn?: string;
  sources?: { title: string; url: string }[];
  /** the contact form below the text, opened on this topic */
  form?: string;
  /** something interactive above the text; a line [[name]] places one inside it */
  widget?: string;
  related?: string[];
  parts: ({ html: string } | { widget: string } | { score: Score })[];
  headings: { id: string; text: string }[];
};

const slugify = (s: string) => s.toLowerCase().replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Turns the text of a page into HTML, with ids on its headings and glossary words marked. */
export function renderPage(text: string, { glossary = true } = {}): Page {
  const { data, content } = matter(text);
  const headings: Page["headings"] = [];
  const scores: Score[] = [];
  const source = content.replace(/^```score\n([\s\S]*?)^```$/gm, (_, json: string) => `[[score:${scores.push(JSON.parse(json)) - 1}]]`);
  const html = (marked.parse(source, { async: false }) as string).replace(/<h2>(.*?)<\/h2>/g, (_, text: string) => {
    const id = slugify(text);
    headings.push({ id, text });
    return `<h2 id="${id}">${text}</h2>`;
  });
  const seen = new Set<Entry>();
  const parts = html
    .split(/<p>\[\[([\w:-]+)\]\]<\/p>/)
    .map((part, i) => (i % 2 ? (part.startsWith("score:") ? { score: scores[Number(part.slice(6))] } : { widget: part }) : { html: glossary ? annotate(part, seen) : part }))
    .filter((p) => !("html" in p) || !!p.html?.trim()) as Page["parts"];
  return { ...(data as Omit<Page, "parts" | "headings">), parts, headings };
}

/** A page written in content/pages, or null. The text is ours, so its HTML is trusted. */
export function readPage(href: string): Page | null {
  const file = path.join(process.cwd(), "content/pages", `${href.slice(1)}.md`);
  return fs.existsSync(file) ? renderPage(fs.readFileSync(file, "utf8")) : null;
}
