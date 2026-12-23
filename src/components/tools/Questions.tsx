"use client";
import Link from "next/link";
import { has, LIMIT, LONGEST, parse, WHO, type Question } from "@/journey/questions";
import { ANSWERS } from "@/lib/answers";
import type { Kept } from "@/lib/keep";
import { PrintButton } from "../PrintButton";
import { KeepBar, useKeep } from "./Keep";
import "@/journey/journey.css";

export function Questions({ kept }: { kept: Kept }) {
  const keep = useKeep(kept);
  const list = parse(keep.get("questions")[""]);
  const put = (next: Question[]) => keep.put("questions", "", next.length ? next : null);
  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const d = new FormData(f);
    const q = String(d.get("q")).trim();
    const who = d.get("who") as Question["who"] | "";
    if (q && !has(list, q)) put([...list, { q, ...(who && { who }) }].slice(0, LIMIT));
    f.reset();
  }
  function note(x: Question, text: string) {
    const a = text.trim();
    if (a === (x.a ?? "")) return;
    put(list.map((y) => (y.q === x.q ? { q: y.q, ...(y.who && { who: y.who }), ...(a && { a }) } : y)));
  }
  return (
    <div className="tool">
      <KeepBar keep={keep} />
      <div className="nb nb-page">
        <p className="nb-paper">
          <span>Date:</span> <span>Who I saw:</span>
        </p>
        {!list.length && <p>Nothing here yet.</p>}
        <ol>
          {list.map((x) => (
            <li key={x.q}>
              <div>
                <strong>{x.q}</strong>
                {x.who && <small>For: {WHO[x.who]}</small>}
                {ANSWERS[x.q] && (
                  <details>
                    <summary>What we can tell you</summary>
                    <p>
                      {ANSWERS[x.q].text} <Link href={ANSWERS[x.q].href}>{ANSWERS[x.q].label}</Link>
                    </p>
                  </details>
                )}
                <textarea rows={2} maxLength={LONGEST.a} defaultValue={x.a} placeholder="What did they say?" aria-label={`Their answer to: ${x.q}`} onBlur={(e) => note(x, e.target.value)} />
                <p className="nb-lines">{x.a}</p>
              </div>
              <button type="button" aria-label={`Remove: ${x.q}`} onClick={() => put(list.filter((y) => y.q !== x.q))}>
                Remove
              </button>
            </li>
          ))}
        </ol>
        <form onSubmit={add}>
          <label className="nb-own">
            Write your own question
            <input name="q" maxLength={LONGEST.q} autoComplete="off" required />
          </label>
          <label>
            Who for
            <select name="who">
              {Object.entries(WHO).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button className="btn j-go">Add</button>
        </form>
      </div>
      <div className="home-actions no-print">
        {list.length > 0 && <PrintButton label="Print my questions" />}
        <Link className="btn btn-member" href="/support/appointment-planner">
          Ideas for questions
        </Link>
      </div>
    </div>
  );
}
