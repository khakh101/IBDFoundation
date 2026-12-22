// Questions and answers, events and reviews. Each has a file in content/ that anyone can edit.
import faq from "../../content/faq.json";
import events from "../../content/events.json";
import reviews from "../../content/reviews.json";
import { annotate, type Entry } from "@/lib/glossary";
import { marked } from "marked";
import { EventList, type SiteEvent } from "./EventList";

export function Faq() {
  const seen = new Set<Entry>();
  return (
    <div className="faq">
      {faq.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h2>{g.title}</h2>
          {g.items.map((i) => (
            <details key={i.q}>
              <summary>{i.q}</summary>
              <div className="prose" dangerouslySetInnerHTML={{ __html: annotate(marked.parse(i.a, { async: false }) as string, seen) }} />
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}

export const Events = () => <EventList events={events as SiteEvent[]} />;

/** Only real reviews, published with consent. content/reviews.json: { name, about, text, date, stars } */
type Review = { name: string; about?: string; text: string; date: string; stars?: number };
export function Reviews() {
  const list = reviews as Review[];
  if (!list.length)
    return (
      <div className="empty">
        <h2>No reviews yet</h2>
        <p>We are new. The first honest one could be yours, and it does not have to be kind.</p>
      </div>
    );
  return (
    <ul className="reviews">
      {list.map((r) => (
        <li key={r.name + r.date}>
          {!!r.stars && (
            <p className="stars" role="img" aria-label={`${r.stars} out of 5`}>
              {"★".repeat(r.stars)}
              <span>{"★".repeat(5 - r.stars)}</span>
            </p>
          )}
          <blockquote>{r.text}</blockquote>
          <p>
            <strong>{r.name}</strong>
            {r.about && `, ${r.about}`}
          </p>
        </li>
      ))}
    </ul>
  );
}
