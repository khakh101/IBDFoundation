// The layout every written page shares, public or behind the professional sign-in.
import Link from "next/link";
import { annotateText } from "@/lib/glossary";
import { PAGES } from "@/lib/navigation";
import type { Page } from "@/lib/pages";
import { SITE_LIVE } from "@/lib/review";
import { ContactForm } from "./ContactForm";
import { ScoreTool } from "./ScoreTool";
import { Widget } from "./Widget";

export function Article({ page, sources = false, approved = false, children }: { page: Page; /** professionals see what a page is based on */ sources?: boolean; /** by a doctor on the team desk, as it stands now */ approved?: boolean; children?: React.ReactNode }) {
  const related = (page.related ?? []).map((href) => PAGES.find((p) => p.href === href)).filter((p) => !!p);
  return (
    <article className="page">
      <header className="page-head">
        <h1>{page.title}</h1>
        <p className="lead" dangerouslySetInnerHTML={{ __html: page.medical ? annotateText(page.lead) : page.lead }} />
        {page.medical &&
          (page.status === "reviewed" ? (
            <p className="page-review">
              Medically reviewed by {page.reviewer}, {page.reviewedOn}.
            </p>
          ) : (
            !SITE_LIVE && !approved && <p className="page-review page-draft">Draft. A medical reviewer has not checked this page yet, so please do not rely on it for decisions about care.</p>
          ))}
      </header>
      {page.headings.length > 3 && (
        <nav className="page-toc" aria-label="On this page">
          <ul>
            {page.headings.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} dangerouslySetInnerHTML={{ __html: h.text }} />
              </li>
            ))}
          </ul>
        </nav>
      )}
      {page.widget && <Widget name={page.widget} />}
      {page.parts.map((p, i) => ("widget" in p ? <Widget key={i} name={p.widget} /> : "score" in p ? <ScoreTool key={i} score={p.score} /> : <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />))}
      {children}
      {page.form && <ContactForm topic={page.form} />}
      {sources && !!page.sources?.length && (
        <section className="page-sources" aria-labelledby="sources-t">
          <h2 id="sources-t">References</h2>
          <ol>
            {page.sources.map((s, i) => (
              <li key={s.url} id={`ref-${i + 1}`}>
                <a href={s.url}>{s.title}</a>
              </li>
            ))}
          </ol>
        </section>
      )}
      {related.length > 0 && (
        <nav className="page-next" aria-labelledby="next-t">
          <h2 id="next-t">Read next</h2>
          <ul>
            {related.map((r) => (
              <li key={r.href}>
                <Link href={r.href}>{r.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
