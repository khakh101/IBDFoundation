"use client";
import data from "../../../content/medicines.json";
import type { Kept } from "@/lib/keep";
import { PrintButton } from "../PrintButton";
import { KeepBar, useKeep } from "./Keep";
import { Milk } from "./Milk";

const bnfName = (slug: string) => slug.split("-")[0];

export function Medicines({ kept }: { kept: Kept }) {
  const keep = useKeep(kept);
  const mine = keep.get<string[]>("medicines")[""] ?? [];
  const setMine = (list: string[]) => keep.put("medicines", "", list);
  const shown = data.medicines.filter((m) => mine.includes(m.id));
  return (
    <>
      <section className="pick no-print" aria-labelledby="pick-t">
        <h2 id="pick-t">Which ones do you take?</h2>
        <div className="chips">
          {data.medicines.map((m) => (
            <button key={m.id} type="button" aria-pressed={mine.includes(m.id)} onClick={() => setMine(mine.includes(m.id) ? mine.filter((x) => x !== m.id) : [...mine, m.id])}>
              {m.name}
            </button>
          ))}
        </div>
        <KeepBar keep={keep} />
      </section>

      <div role="status" className="sr-only">
        {shown.length} chosen
      </div>
      {shown.map((m) => (
        <section key={m.id} className="med" id={m.id} aria-labelledby={`${m.id}-t`}>
          <h2 id={`${m.id}-t`}>{m.name}</h2>
          {"also" in m && <p className="med-also">{m.also}</p>}
          <p className="med-main">{m.main}</p>
          {"milk" in m && <Milk />}
          <div className="med-cols">
            <div>
              <h3>How to take it</h3>
              <ul>
                {m.take.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <h3>Missed a dose?</h3>
              <p>{m.missed}</p>
            </div>
            <div>
              {m.avoid.length > 0 && (
                <div className="med-avoid">
                  <h3>Do not mix without asking</h3>
                  <dl>
                    {m.avoid.map((a) => (
                      <div key={a.what}>
                        <dt>{a.what}</dt>
                        <dd>{a.why}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              <h3>Tell your team or pharmacist if you also take</h3>
              <ul>
                {m.check.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="med-bnf">
            Every interaction, in the British National Formulary:{" "}
            {m.bnf.map((slug, i) => (
              <span key={slug}>
                {i > 0 && ", "}
                <a href={`https://bnf.nice.org.uk/drugs/${slug}/#interactions`}>{bnfName(slug)}</a>
              </span>
            ))}
          </p>
        </section>
      ))}
      {shown.length > 0 && <PrintButton label="Print my medicines" />}

      <section className="everyday" aria-labelledby="every-t">
        <h2 id="every-t">Before you buy or start something new</h2>
        <dl>
          {data.everyday.map((e) => (
            <div key={e.what}>
              <dt>{e.what}</dt>
              <dd>{e.say}</dd>
            </div>
          ))}
        </dl>
        <p>
          The list is not complete. Show your pharmacist everything you take, including vitamins and herbal products. Do not stop a medicine because of something you read here: call your IBD team first. If you took too much, call NHS 111.
        </p>
      </section>
    </>
  );
}
