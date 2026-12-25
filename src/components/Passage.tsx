// Healthy bowel beside affected bowel, seen from the inside. Works as pictures and text without 3D.
import data from "../../content/passages.json";
import { annotateText } from "@/lib/glossary";
import { PassageMount } from "./PassageMount";

export type PassageId = keyof typeof data;
const FIRST: Record<PassageId, [string, string]> = { crohns: ["ileum", "crohns"], uc: ["colon", "uc"], mc: ["mc", "mc"] };

export function Passage({ id }: { id: PassageId }) {
  const p = data[id];
  return (
    <section className="passage" data-passage={id} aria-labelledby={`passage-${id}`}>
      <h2 id={`passage-${id}`}>{p.title}</h2>
      <p className="passage-lead">Travel through both at the same time. The pictures are simplified models, not photographs.</p>
      <div className="passage-view" aria-hidden="true">
        <canvas />
        {["Healthy", p.affected].map((name, i) => (
          <div key={name} data-pane="">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/journey/inside-${FIRST[id][i]}-0.webp`} width={640} height={480} alt="" loading="lazy" />
            <b>{name}</b>
          </div>
        ))}
      </div>
      <div className="passage-steps">
        {p.steps.map((s, i) => (
          <button key={s.name} type="button" data-step={i} aria-current={i ? undefined : "step"}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="passage-bar">
        <button type="button" className="btn" data-play="">
          Play
        </button>
        <input type="range" min={0} max={100} defaultValue={0} aria-label="Move along the bowel" />
      </div>
      <div className="passage-notes" aria-live="polite">
        {p.steps.map((s, i) => (
          <dl key={s.name} data-note={i}>
            <div>
              <dt>Healthy</dt>
              <dd dangerouslySetInnerHTML={{ __html: annotateText(s.healthy) }} />
            </div>
            <div>
              <dt>{p.affected}</dt>
              <dd dangerouslySetInnerHTML={{ __html: annotateText(s.affected) }} />
            </div>
          </dl>
        ))}
      </div>
      <PassageMount />
    </section>
  );
}
