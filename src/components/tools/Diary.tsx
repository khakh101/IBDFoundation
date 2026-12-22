"use client";
import Link from "next/link";
import { useState } from "react";
import { EMPTY, iso, LEVELS, sayDay, severe, sumMonth, weeks, type Day, type Visit } from "@/lib/diary";
import type { Kept } from "@/lib/keep";
import { PrintButton } from "../PrintButton";
import { FORMS, StoolArt } from "../StoolChart";
import { KeepBar, useKeep } from "./Keep";

const here = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD where the reader is
const clock = () => new Date().toTimeString().slice(0, 5);
const say = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(new Date(d));
const full = (d: string) => say(d, { weekday: "long", day: "numeric", month: "long" });

export function Diary({ kept }: { kept: Kept }) {
  const keep = useKeep(kept);
  const days = keep.get<Day>("day");
  const [on, setOn] = useState(here);
  const [month, setMonth] = useState(() => on.slice(0, 7));
  const today = here();
  const [y, m] = month.split("-").map(Number);
  const filled = Object.keys(days).filter((d) => d.startsWith(month)).sort();
  const sum = sumMonth(filled.map((d) => days[d]));
  const go = (by: number) => {
    const to = iso(y, m - 1 + by, 1).slice(0, 7);
    setMonth(to);
    setOn(to === today.slice(0, 7) ? today : `${to}-01`);
  };

  return (
    <div className="tool diary">
      <KeepBar keep={keep} />
      <div className="diary-two no-print">
        <section className="cal" aria-labelledby="cal-t">
          <div className="cal-head">
            <button type="button" aria-label="Month before" onClick={() => go(-1)}>
              &lsaquo;
            </button>
            {/* the server does not know the reader's date */}
            <h2 id="cal-t" aria-live="polite" suppressHydrationWarning>
              {say(`${month}-01`, { month: "long", year: "numeric" })}
            </h2>
            <button type="button" aria-label="Month after" onClick={() => go(1)} disabled={month >= today.slice(0, 7)} suppressHydrationWarning>
              &rsaquo;
            </button>
          </div>
          <table>
            <thead>
              <tr>
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                  <th key={d} scope="col">
                    <abbr title={d}>{d.slice(0, 2)}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks(y, m - 1).map((w, i) => (
                <tr key={i}>
                  {w.map((d, k) => (
                    <td key={k}>
                      {d && (
                        <button type="button" data-n={days[d] ? Math.min(3, Math.ceil(days[d].visits.length / 3)) : undefined} aria-pressed={d === on} aria-current={d === today ? "date" : undefined} aria-label={`${full(d)}. ${sayDay(days[d])}`} disabled={d > today} onClick={() => setOn(d)} suppressHydrationWarning>
                          <span suppressHydrationWarning>{Number(d.slice(8))}</span>
                          {days[d] && <strong>{days[d].visits.length}</strong>}
                          {days[d]?.visits.some((v) => v.blood) && <Drop />}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="cal-key">
            The number is how often you went. <Drop /> means blood.
          </p>
        </section>
        <OneDay key={on} date={on} day={days[on]} save={(d) => keep.put("day", on, d)} />
      </div>

      {severe(days[on]) && (
        <p className="tool-note">
          <strong>Six or more poos a day with blood can mean a severe flare.</strong> Call your IBD team today, or NHS 111 if you cannot reach them. <Link href="/urgent-help">When to get urgent help</Link>
        </p>
      )}

      <section aria-labelledby="sum-t">
        <h2 id="sum-t" suppressHydrationWarning>
          {say(`${month}-01`, { month: "long", year: "numeric" })} at a glance
        </h2>
        {!filled.length ? (
          <p>Nothing noted this month yet.</p>
        ) : (
          <>
            <dl className="tiles">
              <Tile name="Days noted" value={sum.noted} />
              <Tile name="Times a day, on average" value={sum.average} />
              <Tile name="Most in one day" value={sum.most} />
              <Tile name="Days with blood" value={sum.blood} />
              {sum.type && <Tile name={`Most often: ${FORMS[sum.type - 1].name.toLowerCase()}`} value={`Type ${sum.type}`} />}
            </dl>
            <div className="diary-scroll" tabIndex={0} role="region" aria-labelledby="sum-t">
              <table>
                <thead>
                  <tr>
                    {["Day", "Times", "When, and which type", "Blood", "Pain", "Tiredness", "Note"].map((h) => (
                      <th key={h} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filled.map((d) => (
                    <tr key={d}>
                      <th scope="row">{say(d, { weekday: "short", day: "numeric", month: "short" })}</th>
                      <td>{days[d].visits.length}</td>
                      <td>{days[d].visits.map((v) => [v.at, v.type && `type ${v.type}`].filter(Boolean).join(" ")).filter(Boolean).join(", ")}</td>
                      <td>{days[d].visits.some((v) => v.blood) ? "Yes" : "No"}</td>
                      <td>{LEVELS[days[d].pain]}</td>
                      <td>{LEVELS[days[d].tired]}</td>
                      <td>{days[d].note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="no-print">
              <PrintButton label="Print this month" />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

const Tile = ({ name, value }: { name: string; value: string | number }) => (
  <div>
    <dt>{name}</dt>
    <dd>{value}</dd>
  </div>
);

const Drop = () => (
  <svg className="drop" viewBox="0 0 12 16" width="9" height="12" aria-hidden="true">
    <path d="M6 1C9 6 11 8 11 11A5 5 0 0 1 1 11C1 8 3 6 6 1Z" fill="currentColor" />
  </svg>
);

function OneDay({ date, day, save }: { date: string; day?: Day; save: (d: Day | null) => void }) {
  const d = day ?? EMPTY;
  const [type, setType] = useState<number>();
  const [blood, setBlood] = useState(false);
  const [at, setAt] = useState(() => (date === here() ? clock() : ""));

  function add() {
    const visit: Visit = { ...(at && { at }), ...(type && { type }), ...(blood && { blood }) };
    save({ ...d, visits: [...d.visits, visit].sort((a, b) => (a.at ?? "99").localeCompare(b.at ?? "99")).slice(0, 50) });
    setType(undefined);
    setBlood(false);
  }
  return (
    <section className="oneday" aria-labelledby="day-t">
      <h2 id="day-t" suppressHydrationWarning>
        {full(date)}
      </h2>
      <p className="oneday-say" role="status">
        {sayDay(day)}
      </p>
      {d.visits.length > 0 && (
        <ul className="visits">
          {d.visits.map((v, i) => (
            <li key={i}>
              <span className="visit-at">{v.at ?? "No time"}</span>
              {v.type && <StoolArt type={v.type} />}
              <span>
                {v.type ? FORMS[v.type - 1].name : "Type not noted"}
                {v.blood && (
                  <>
                    , <Drop /> blood
                  </>
                )}
              </span>
              <button type="button" className="linklike" aria-label={`Remove the visit ${v.at ? `at ${v.at}` : i + 1}`} onClick={() => save({ ...d, visits: d.visits.filter((_, k) => k !== i) })}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <fieldset className="add-visit">
        <legend>Add a visit to the toilet</legend>
        <div className="types" role="group" aria-label="What did it look like?">
          {FORMS.map((f, i) => (
            <button key={f.name} type="button" aria-pressed={type === i + 1} onClick={() => setType(type === i + 1 ? undefined : i + 1)}>
              <StoolArt type={i + 1} />
              <span>
                <b>{i + 1}</b> {f.name}
              </span>
            </button>
          ))}
        </div>
        <div className="add-row">
          <label>
            Time
            <input type="time" value={at} onChange={(e) => setAt(e.target.value)} suppressHydrationWarning />
          </label>
          <label className="consent">
            <input type="checkbox" checked={blood} onChange={(e) => setBlood(e.target.checked)} />
            <span>There was blood</span>
          </label>
          <button type="button" className="btn j-go" onClick={add}>
            Add
          </button>
        </div>
      </fieldset>
      {!day && (
        <button type="button" className="btn btn-member" onClick={() => save(EMPTY)}>
          I did not go this day
        </button>
      )}

      <div className="day-more">
        {(["pain", "tired"] as const).map((n) => (
          <label key={n}>
            {n === "pain" ? "Tummy pain" : "Tiredness"}
            <select value={d[n]} onChange={(e) => save({ ...d, [n]: Number(e.target.value) })}>
              {LEVELS.map((l, i) => (
                <option key={l} value={i}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="day-note">
          Note: a new food, a missed tablet, stress
          <input key={d.note} defaultValue={d.note} maxLength={200} onBlur={(e) => e.target.value.trim() !== d.note && save({ ...d, note: e.target.value.trim() })} />
        </label>
      </div>
      {day && (
        <button type="button" className="linklike" onClick={() => window.confirm("Clear this day?") && save(null)}>
          Clear this day
        </button>
      )}
    </section>
  );
}
