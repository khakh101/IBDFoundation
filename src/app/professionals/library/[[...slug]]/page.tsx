// The professional library. Its pages live in the database (table pro_pages), not in this public
// repository, and the database only hands them to someone whose yearly membership is paid.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Article } from "@/components/Article";
import { LogOut, ProClosed, ProTabs } from "@/components/ProFrame";
import { isApproved } from "@/lib/approvals";
import { day, endless } from "@/lib/members";
import { renderPage } from "@/lib/pages";
import { membership } from "@/lib/pro";
import { bookNow } from "@/lib/reviews";

/** pro_pages.place 100 to 199 is on the first shelf, 200 to 299 on the second, and so on */
const SHELVES = ["Score calculators", "Treatment steps", "Medicines", "Risk and safety", "For your clinic"];

type Props = { params: Promise<{ slug?: string[] }> };
export const metadata: Metadata = { title: "Professional library", robots: { index: false } };

export default async function Library({ params }: Props) {
  const slug = (await params).slug;
  const { db, email, until, active } = await membership();

  if (!db || !active) return <ProClosed title="Professional library" email={email} until={until} />;

  if (slug) {
    if (slug.length > 1) notFound();
    const { data } = await db.from("pro_pages").select("body").eq("slug", slug[0]).maybeSingle();
    if (!data) notFound();
    return (
      <>
        <p className="pro-back">
          <Link href="/professionals/library">Professional library</Link>
        </p>
        <Article page={renderPage(data.body, { glossary: false })} sources approved={await isApproved(bookNow(slug[0], data.body))} />
      </>
    );
  }

  const { data: pages } = await db.from("pro_pages").select("slug,place,title,summary").order("place");
  return (
    <article className="page">
      <header className="page-head">
        <h1>Professional library</h1>
        <p className="lead">Every page ends with its references. Nothing you enter in a calculator is stored or sent.</p>
        <p className="page-review">
          Logged in as {email}. {endless(until!) ? "Founder account, without an end." : `Membership paid until ${day(until!)}.`}
        </p>
      </header>
      <ProTabs at="library" />
      {SHELVES.map((shelf, i) => {
        const books = (pages ?? []).filter((p) => Math.floor(p.place / 100) === i + 1);
        return (
          !!books.length && (
            <section key={shelf} aria-labelledby={`shelf-${i}`}>
              <h2 id={`shelf-${i}`}>{shelf}</h2>
              <ul className="pro-list">
                {books.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/professionals/library/${p.slug}`}>
                      <strong>{p.title}</strong>
                      <span>{p.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
      <LogOut />
    </article>
  );
}
