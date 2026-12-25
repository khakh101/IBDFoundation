"use client";
import { useState } from "react";
import data from "../../content/glossary.json";

type Entry = { term: string; also?: string[]; say?: string; text: string };
const ALL: (Entry & { find: string; letter: string })[] = (data as Entry[]).map((e) => ({
  ...e,
  find: [e.term, ...(e.also ?? []), e.text].join(" ").toLowerCase(),
  letter: /^[a-z]/i.test(e.term.replace(/^-/, "")) ? e.term.replace(/^-/, "")[0].toUpperCase() : "0–9",
}));

export function GlossaryList() {
  const [q, setQ] = useState("");
  const want = q.trim().toLowerCase();
  const found = want ? ALL.filter((e) => e.find.includes(want)) : ALL;
  const groups = new Map<string, typeof ALL>();
  for (const e of found) groups.set(e.letter, [...(groups.get(e.letter) ?? []), e]);
  return (
    <div className="gloss">
      <label className="gloss-find">
        Find a word
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example: remission" />
      </label>
      <p role="status" className="gloss-count">
        {want ? `${found.length} ${found.length === 1 ? "word" : "words"} found` : `${ALL.length} words, in plain English.`}
      </p>
      {!want && (
        <nav className="gloss-az" aria-label="Letters">
          {[...groups.keys()].map((l) => (
            <a key={l} href={`#letter-${l}`}>
              {l}
            </a>
          ))}
        </nav>
      )}
      {[...groups].map(([l, entries]) => (
        <section key={l} aria-labelledby={`letter-${l}`}>
          <h2 id={`letter-${l}`}>{l}</h2>
          <dl>
            {entries.map((e) => (
              <div key={e.term}>
                <dt>
                  {e.term}
                  {e.say && <span> say {e.say}</span>}
                </dt>
                <dd>{e.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
