// The glossary (content/glossary.json) and the highlighting that uses it. annotate() marks the
// first use of each word in a page; GlossaryTips shows the meaning on hover, focus or tap.
import data from "../../content/glossary.json";

export type Entry = { term: string; also?: string[]; say?: string; text: string; /** in the list, but too everyday to highlight */ quiet?: boolean };
export const GLOSSARY: Entry[] = data;

const words = new Map<string, Entry>();
/** Short forms such as IV or MAP only count in capitals. */
const key = (w: string) => (/^[A-Z0-9&-]{2,}$/.test(w) ? w : w.toLowerCase());
// quiet words are recognised too, so that "ulcerative colitis" is not marked at "colitis"
for (const e of GLOSSARY) for (const w of [e.term, ...(e.also ?? [])]) words.set(key(w.replace(/’/g, "'")), e);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/&/g, "(?:&amp;|&)").replace(/'/g, "(?:'|’|&#39;)");
const PATTERN = new RegExp(`(?<![\\w-])(${[...words.keys()].sort((a, b) => b.length - a.length).map(esc).join("|")})(?![\\w-])`, "gi");
const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const SKIP = /^(a|h[1-6]|button|summary|code|label|figure|svg)$/;

/** Marks the first use of each glossary word in some HTML. Share `seen` to span several pieces. */
export function annotate(html: string, seen = new Set<Entry>()): string {
  let skip = 0;
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      const tag = /^<(\/?)([a-z0-9]+)/i.exec(part);
      if (tag) {
        if (SKIP.test(tag[2].toLowerCase()) && !part.endsWith("/>")) skip += tag[1] ? -1 : 1;
        return part;
      }
      if (skip > 0 || !part.trim()) return part;
      return part.replace(PATTERN, (m) => {
        const plain = m.replace(/&amp;/g, "&").replace(/’|&#39;/g, "'");
        const e = words.get(plain) ?? words.get(plain.toLowerCase());
        if (!e || e.quiet || seen.has(e)) return m;
        seen.add(e);
        return `<span class="gl" role="button" tabindex="0" aria-expanded="false" data-term="${attr(e.term)}" data-text="${attr(e.text)}">${m}</span>`;
      });
    })
    .join("");
}

/** The same for plain text. */
export const annotateText = (text: string, seen?: Set<Entry>) => annotate(text.replace(/&/g, "&amp;").replace(/</g, "&lt;"), seen);
