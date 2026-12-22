"use client";
import Link from "next/link";
import { useState } from "react";
import { useStored } from "@/lib/use-stored";
import { PrintButton } from "../PrintButton";

type Entry = { on: string; stools: number; blood: boolean; pain: number; tired: number; note: string };
const LEVELS = ["None", "Mild", "Moderate", "Severe"];
const here = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD where the reader is
const short = (d: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(d));

export function Diary() {
  const [days, save] = useStored<Entry[]>("ibd-diary", []);
  const [said, setSaid] = useState("");
  const last = days.slice(0, 7);
  const average = last.length ? Math.round((last.reduce((s, d) => s + d.stools, 0) / last.length) * 10) / 10 : 0;
  const severe = days[0]?.blood && days[0].stools >= 6;

  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const entry: Entry = { on: String(f.get("on")), stools: Number(f.get("stools")), blood: f.get("blood") === "on", pain: Number(f.get("pain")), tired: Number(f.get("tired")), note: String(f.get("note")).trim() };
    save([entry, ...days.filter((d) => d.on !== entry.on)].sort((a, b) => b.on.localeCompare(a.on)).slice(0, 400));
    setSaid(`Saved for ${short(entry.on)}.`);
  }

  return (
    <div className="tool">
      <form className="contact no-print" onSubmit={add}>
        <div className="contact-row">
          <label>
            Day
            {/* the server does not know the reader's date */}
            <input type="date" name="on" defaultValue={here()} max={here()} suppressHydrationWarning required />
          </label>
          <label>
            How many poos in 24 hours?
            <input type="number" name="stools" min={0} max={50} required />
          </label>
        </div>
        <div className="contact-row">
          {(["pain", "tired"] as const).map((n) => (
            <label key={n}>
              {n === "pain" ? "Tummy pain" : "Tiredness"}
              <select name={n} defaultValue="0">
                {LEVELS.map((l, i) => (
                  <option key={l} value={i}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <label className="consent">
          <input type="checkbox" name="blood" />
          <span>There was blood</span>
        </label>
        <label>
          Note (optional): a new food, a missed tablet, stress
          <input name="note" maxLength={200} />
        </label>
        <button className="btn j-go">Save this day</button>
        <p role="status">{said}</p>
      </form>

      {severe && (
        <p className="tool-note">
          <strong>Six or more poos a day with blood can mean a severe flare.</strong> Call your IBD team today, or NHS 111 if you cannot reach them. <Link href="/urgent-help">When to get urgent help</Link>
        </p>
      )}
      {days.length > 0 && (
        <section aria-labelledby="diary-t">
          <h2 id="diary-t">Your last {last.length === 1 ? "day" : `${last.length} days`}</h2>
          <p>
            {average} poos a day on average. Blood on {last.filter((d) => d.blood).length} of {last.length}.
          </p>
          <div className="diary-scroll" tabIndex={0} role="region" aria-labelledby="diary-t">
            <table>
              <thead>
                <tr>
                  {["Day", "Poos", "Blood", "Pain", "Tiredness", "Note"].map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {days.map((d) => (
                  <tr key={d.on}>
                    <th scope="row">{short(d.on)}</th>
                    <td>{d.stools}</td>
                    <td>{d.blood ? "Yes" : "No"}</td>
                    <td>{LEVELS[d.pain]}</td>
                    <td>{LEVELS[d.tired]}</td>
                    <td>{d.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="home-actions no-print">
            <PrintButton label="Print for my appointment" />
            <button type="button" className="btn btn-member" onClick={() => window.confirm("Delete the whole diary?") && (save([]), setSaid(""))}>
              Delete the diary
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
