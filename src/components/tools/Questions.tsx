"use client";
import Link from "next/link";
import type { Kept } from "@/lib/keep";
import { PrintButton } from "../PrintButton";
import { KeepBar, useKeep } from "./Keep";

export function Questions({ kept }: { kept: Kept }) {
  const keep = useKeep(kept);
  const list = keep.get<string[]>("questions")[""] ?? [];
  const put = (next: string[]) => keep.put("questions", "", next.length ? next : null);
  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const q = String(new FormData(f).get("q")).trim();
    if (q && !list.includes(q)) put([...list, q].slice(0, 50));
    f.reset();
  }
  return (
    <div className="tool">
      <KeepBar keep={keep} />
      {list.length ? (
        <ol className="my-questions">
          {list.map((q) => (
            <li key={q}>
              <span>{q}</span>
              <button type="button" className="linklike no-print" aria-label={`Remove: ${q}`} onClick={() => put(list.filter((x) => x !== q))}>
                Remove
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p>Nothing here yet.</p>
      )}
      <form className="contact no-print" onSubmit={add}>
        <label>
          Write a question
          <input name="q" maxLength={300} autoComplete="off" required />
        </label>
        <button className="btn j-go">Add</button>
      </form>
      <div className="home-actions no-print">
        <Link className="btn btn-member" href="/support/appointment-planner">
          Ideas for questions
        </Link>
        {list.length > 0 && <PrintButton label="Print my questions" />}
      </div>
    </div>
  );
}
