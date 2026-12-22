"use client";
import { useId, useState } from "react";
import { work, type Answers, type Score } from "@/lib/score";

/** Adds up one published score and shows the sum. It stores and sends nothing. */
export function ScoreTool({ score: s }: { score: Score }) {
  const [a, setA] = useState<Answers>({});
  const id = useId();
  const r = work(s, a);
  const set = (i: number, v: Answers[number]) => setA({ ...a, [i]: v });
  const sums = r.parts.filter((p) => p.points);

  return (
    <section className="score" aria-labelledby={`${id}t`}>
      <h3 id={`${id}t`}>{s.name}</h3>
      {s.items.map((it, i) => {
        const k = `${id}${i}`;
        return (
          <div key={i}>
            {it.group && <h4>{it.group}</h4>}
            <div className="score-item">
              {it.type === "ticks" ? (
                <fieldset>
                  <legend>{it.label}</legend>
                  {it.options.map((o, j) => (
                    <label key={o}>
                      <input
                        type="checkbox"
                        checked={(a[i] as boolean[] | undefined)?.[j] ?? false}
                        onChange={(e) => set(i, it.options.map((_, n) => (n === j ? e.target.checked : ((a[i] as boolean[] | undefined)?.[n] ?? false))))}
                      />
                      {o}
                    </label>
                  ))}
                </fieldset>
              ) : (
                <>
                  <label htmlFor={k}>
                    {it.label}
                    {it.note && <small>{it.note}</small>}
                  </label>
                  {it.type === "pick" ? (
                    <select id={k} value={(a[i] as string) ?? ""} onChange={(e) => set(i, e.target.value)}>
                      <option value="">Choose</option>
                      {it.options.map(([l, p], j) => (
                        <option key={l} value={j}>
                          {l}
                          {s.codes || s.rule ? "" : ` (${p})`}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="score-num">
                      <input id={k} type="number" inputMode="decimal" min={it.min} max={it.max} step={it.step ?? 1} value={(a[i] as string) ?? ""} aria-invalid={r.bad.includes(i)} aria-describedby={r.bad.includes(i) ? `${k}e` : undefined} onChange={(e) => set(i, e.target.value)} />
                      {it.unit && <span>{it.unit}</span>}
                      {r.bad.includes(i) && (
                        <small id={`${k}e`} className="score-bad">
                          Please enter {it.min} to {it.max}.
                        </small>
                      )}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
      <div className="score-out" role="status">
        {r.total !== undefined ? (
          <>
            <p>
              <strong>
                {r.total}
                {s.max ? ` of ${s.max}` : ""}
              </strong>
              {r.label && ` ${r.label}`}
            </p>
            <p className="score-sum">
              {sums.length ? sums.map((p) => `${p.label} ${p.points}`).join(" + ").replace(/ \+ ([^+]*) -/g, " + $1 −") : "Every item scored 0"}
            </p>
          </>
        ) : r.label ? (
          <p>
            <strong>{r.label}</strong>
          </p>
        ) : (
          <p>
            {r.done} of {r.needed} answered{s.rule ? "" : ". The result appears when all are filled in"}.
          </p>
        )}
      </div>
      {s.note && <p className="score-note">{s.note}</p>}
      <button type="button" className="linklike" onClick={() => setA({})}>
        Clear
      </button>
    </section>
  );
}
