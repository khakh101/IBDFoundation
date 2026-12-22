"use client";
import { useEffect, useState } from "react";

/** content/events.json. start and end carry the UK offset: 2027-03-14T18:30:00+00:00 */
export type SiteEvent = { title: string; start: string; end: string; where: "online" | "in-person"; place: string; text: string; cost?: string; link?: string };

const KINDS = [["all", "All events"], ["online", "Online"], ["in-person", "In person"]] as const;
const show = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", ...o }).format(new Date(iso));

export function EventList({ events }: { events: SiteEvent[] }) {
  const [kind, setKind] = useState<(typeof KINDS)[number][0]>("all");
  const [now, setNow] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setNow(Date.now()));
    return () => clearTimeout(t);
  }, []);
  // events that are over disappear on their own
  const coming = events.filter((e) => Date.parse(e.end) > now).sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const list = coming.filter((e) => kind === "all" || e.where === kind);
  return (
    <div className="events">
      <div className="chips" role="group" aria-label="Show">
        {KINDS.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
            {label}
          </button>
        ))}
      </div>
      {list.length ? (
        <ul>
          {list.map((e) => (
            <li key={e.title + e.start}>
              <time dateTime={e.start}>
                <b>{show(e.start, { day: "numeric" })}</b>
                {show(e.start, { month: "short" })}
              </time>
              <div>
                <p className="event-kind">{e.where === "online" ? "Online" : "In person"}</p>
                <h2>{e.title}</h2>
                <p>
                  {show(e.start, { weekday: "long", hour: "numeric", minute: "2-digit" })} to {show(e.end, { hour: "numeric", minute: "2-digit" })}, {e.place}
                  {e.cost && `. ${e.cost}`}
                </p>
                <p>{e.text}</p>
                {e.link && (
                  <a className="btn btn-member" href={e.link}>
                    Book a place
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty" role="status">
          <h2>Nothing planned {kind === "online" ? "online" : kind === "in-person" ? "in person" : "yet"}</h2>
          <p>As soon as a date is set, it appears here. Our newsletter tells you too.</p>
        </div>
      )}
    </div>
  );
}
