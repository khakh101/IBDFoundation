// One text with its sources, what was said about it, and the place to approve it or ask for changes.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Article } from "@/components/Article";
import { VerdictForm } from "@/components/ReviewForms";
import { Bmi } from "@/components/tools/Bmi";
import { Foods } from "@/components/tools/Foods";
import { Medicines } from "@/components/tools/Medicines";
import { Widget } from "@/components/Widget";
import { readPage, renderPage } from "@/lib/pages";
import { account } from "@/lib/pro";
import { stateOf, STATES } from "@/lib/review-state";
import { allReviews, leafletOf, textOf, toReview } from "@/lib/reviews";
import { can } from "@/lib/staff";
import { ReviewCard } from "../../reviews";

export const metadata: Metadata = { title: "Review a text", robots: { index: false } };

export default async function ReviewOne({ params }: { params: Promise<{ key: string[] }> }) {
  const me = await account();
  if (!me) redirect("/sign-in");
  if (!me.staff || !can(me.staff, "review")) notFound();
  const key = (await params).key.join("/");
  const [items, all, own] = await Promise.all([toReview(me.db), allReviews(me.db), me.db.rpc("my_reviewer")]);
  const item = items.find((i) => i.key === key);
  if (!item) notFound();
  const said = all.filter((r) => r.page === key);
  const { state } = stateOf(item, all);

  let page = key.includes("/") ? readPage(`/${key}`) : null;
  if (key.startsWith("library/")) {
    const { data } = await me.db.from("pro_pages").select("body").eq("slug", key.slice(8)).maybeSingle();
    page = data && renderPage(data.body, { glossary: false });
  }
  const leaflet = leafletOf(key);
  const text = textOf(key) as { sources?: unknown } | undefined;

  return (
    <>
      <p className="pro-back">
        <Link href="/staff?show=review">Page reviews</Link>
      </p>
      <section className="rv-top" aria-label="Where this text stands">
        <p>
          <span className={`rv-state rv-${state}`}>{STATES[state]}</span> <a href="#verdict">Go to your review</a>
        </p>
        {item.href && (
          <p>
            <a href={item.href}>{leaflet ? "Open the PDF" : "See it as visitors do"}</a>
          </p>
        )}
      </section>
      {page ? (
        <Article page={{ ...page, form: undefined, related: [] }} sources approved={state === "approved"} />
      ) : (
        <article className="page">
          <header className="page-head">
            <h1>{item.title}</h1>
          </header>
          {leaflet && (
            <p className="prose">
              Please read the PDF itself: <a href={item.href}>open {item.title}</a>. The list below has the sources, but not every word of the PDF.
            </p>
          )}
          {key === "text/medicines" && <Medicines kept={{ on: false, rows: {} }} />}
          {key === "text/bmi" && <Bmi kept={{ on: false, rows: {} }} />}
          {key === "text/nutrients" && <Foods />}
          {["days", "faq", "glossary"].map((w) => key === `text/${w}` && <Widget key={w} name={w} />)}
          {(leaflet || text) && (
            <details className="rv-raw" open={key !== "text/glossary"}>
              <summary>{leaflet ? "What it is based on" : "Every word of it, in one list"}</summary>
              <Words of={leaflet ?? text} />
            </details>
          )}
        </article>
      )}
      <div className="page rv-end">
        {said.length > 0 && (
          <>
            <h2>What was said about it</h2>
            <ul className="desk">
              {said.map((r) => (
                <ReviewCard key={r.id} r={r} settle={me.staff!.founder} />
              ))}
            </ul>
          </>
        )}
        {own.data ? (
          <VerdictForm page={key} version={item.version} />
        ) : (
          <p id="verdict">
            To approve this or ask for changes, <Link href="/staff?show=review&profile=1">add your name, photo and GMC number first</Link>.
          </p>
        )}
      </div>
    </>
  );
}

const SKIP = new Set(["status", "reviewer", "reviewedOn", "file", "id", "art", "camera", "href", "_note"]);
/** All sentences in a content file, under the names they have there, with its sources as links. */
function Words({ of }: { of: unknown }) {
  if (typeof of === "string") return /^https?:\/\//.test(of) ? <a href={of}>{of}</a> : <>{of}</>;
  if (typeof of === "number" || typeof of === "boolean") return <>{String(of)}</>;
  if (!of || typeof of !== "object") return null;
  const rows = Array.isArray(of) ? of.map((v) => ["", v] as const) : Object.entries(of).filter(([k]) => !SKIP.has(k));
  return (
    <ul>
      {rows.map(([k, v], i) => (
        <li key={i}>
          {k && <b>{k}: </b>}
          <Words of={v} />
        </li>
      ))}
    </ul>
  );
}
