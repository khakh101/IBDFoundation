// The professional library. Its pages live in the database (table pro_pages), not in this public
// repository, and the database only hands them to someone whose yearly membership is paid.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { signOut } from "@/app/sign-in/actions";
import { Article } from "@/components/Article";
import { day } from "@/lib/members";
import { renderPage } from "@/lib/pages";
import { membership } from "@/lib/pro";

/** pro_pages.place 100 to 199 is on the first shelf, 200 to 299 on the second, and so on */
const SHELVES = ["Score calculators", "Treatment steps", "Medicines", "Risk and safety", "For your clinic"];

type Props = { params: Promise<{ slug?: string[] }> };
export const metadata: Metadata = { title: "Members' library", robots: { index: false } };

export default async function Library({ params }: Props) {
  const slug = (await params).slug;
  const { db, email, until, active } = await membership();

  if (!db || !active)
    return (
      <article className="page">
        <header className="page-head">
          <h1>Members&rsquo; library</h1>
          <p className="lead">This part of the site is for healthcare professionals with a yearly membership.</p>
        </header>
        <div className="prose locked">
          {email ? (
            <>
              <p>
                You are logged in as <strong>{email}</strong>. {until ? `Your membership ended on ${day(until)}.` : "There is no paid membership for this address yet."}
              </p>
              <p>
                <Link className="btn j-go" href="/professionals/membership">
                  {until ? "Renew membership" : "Become a professional member"}
                </Link>
              </p>
              <form action={signOut}>
                <button className="btn btn-member" type="submit">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <p className="home-actions">
              <Link className="btn j-go" href="/sign-in">
                Log in
              </Link>
              <Link className="btn btn-member" href="/professionals/membership">
                See what membership includes
              </Link>
            </p>
          )}
        </div>
      </article>
    );

  if (slug) {
    if (slug.length > 1) notFound();
    const { data } = await db.from("pro_pages").select("body").eq("slug", slug[0]).maybeSingle();
    if (!data) notFound();
    return (
      <>
        <p className="pro-back">
          <Link href="/professionals/library">Members&rsquo; library</Link>
        </p>
        <Article page={renderPage(data.body, { glossary: false })} sources />
      </>
    );
  }

  const { data: pages } = await db.from("pro_pages").select("slug,place,title,summary").order("place");
  return (
    <article className="page">
      <header className="page-head">
        <h1>Members&rsquo; library</h1>
        <p className="lead">Every page ends with its references. Nothing you enter in a calculator is stored or sent.</p>
        <p className="page-review">
          Logged in as {email}. Membership paid until {day(until!)}.
        </p>
      </header>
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
      <form action={signOut}>
        <button className="btn btn-member" type="submit">
          Log out
        </button>
      </form>
    </article>
  );
}
