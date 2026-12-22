// Every page in the menu and footer. Its text is content/pages/<address>.md; a real route
// (src/app/learn/ibd-basics/page.tsx, say) takes over from this one automatically.
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Planner } from "@/components/Planner";
import { PAGES } from "@/lib/navigation";
import { readPage } from "@/lib/pages";
import { SITE_LIVE } from "@/lib/review";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;
export const generateStaticParams = () => PAGES.map((p) => ({ slug: p.href.slice(1).split("/") }));

const hrefOf = async (params: Props["params"]) => `/${(await params).slug.join("/")}`;

function load(href: string) {
  const page = readPage(href);
  if (!page) throw new Error(`${href} is in navigation.json but content/pages${href}.md does not exist`);
  return page;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = load(await hrefOf(params));
  return { title: page.title, description: page.lead };
}

export default async function ContentPage({ params }: Props) {
  const page = load(await hrefOf(params));
  const related = (page.related ?? []).map((href) => PAGES.find((p) => p.href === href)).filter((p) => !!p);
  return (
    <article className="page">
      <header className="page-head">
        <h1>{page.title}</h1>
        <p className="lead">{page.lead}</p>
        {page.medical &&
          (page.status === "reviewed" ? (
            <p className="page-review">
              Medically reviewed by {page.reviewer}, {page.reviewedOn}.
            </p>
          ) : (
            !SITE_LIVE && <p className="page-review page-draft">Draft. A medical reviewer has not checked this page yet, so please do not rely on it for decisions about your care.</p>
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
      {page.widget === "planner" && <Planner />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
      {page.form && <ContactForm topic={page.form} />}
      {!!page.sources?.length && (
        <section className="page-sources" aria-labelledby="sources-t">
          <h2 id="sources-t">Sources</h2>
          <ul>
            {page.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url}>{s.title}</a>
              </li>
            ))}
          </ul>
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
