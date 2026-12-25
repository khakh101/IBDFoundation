// The journey's HTML: a readable article on its own. JourneyMount adds the 3D model and controls.
import Link from "next/link";
import data from "../../content/journey.json";
import { annotateText } from "@/lib/glossary";
import { isApproved } from "@/lib/approvals";
import { textNow } from "@/lib/reviews";
import { DraftNote } from "./DraftNote";
import { JourneyMount } from "./JourneyMount";
import { Notebook } from "./Notebook";
import { Microscope, Wall } from "./Walls";
import "@/journey/journey.css";

const W = data.words;
type Inside = { after: string; title: string; text: string };
/** Plain text with its glossary words marked. */
const G = ({ className, children }: { className?: string; children: string }) => <p className={className} dangerouslySetInnerHTML={{ __html: annotateText(children) }} />;
const MODES = [
  { id: "healthy", name: "Healthy", short: "Healthy" },
  { id: "crohns", name: "Crohn\u2019s disease", short: "Crohn\u2019s" },
  { id: "uc", name: "Ulcerative colitis", short: "Ulcerative" },
  { id: "mc", name: "Microscopic colitis", short: "Microscopic" },
];
const MORE = { crohns: "/learn/crohns-disease", uc: "/learn/ulcerative-colitis", mc: "/learn/microscopic-colitis" };
const inside = Object.entries(data.inside) as [string, Inside][];

function Scene({ id, h, metres, stop, children }: { id: string; h: number; metres?: number; stop?: string; children: React.ReactNode }) {
  return (
    <section id={`stop-${id}`} className="j-scene" data-scene={id} data-metres={metres} data-stop={stop} style={{ "--h": h } as React.CSSProperties} aria-labelledby={`t-${id}`}>
      <div className="j-stick">{children}</div>
    </section>
  );
}

export async function Journey() {
  const approved = await isApproved(textNow("text/journey"), textNow("text/passages"));
  return (
    <section id="journey" className="journey" data-mode="healthy" aria-label="A journey through the bowel">
      <div className="j-hud">
        <fieldset className="j-switch" data-j-switch="">
          <legend className="sr-only">Show the gut as healthy, or with</legend>
          {MODES.map((m) => (
            <label key={m.id}>
              <input type="radio" name="j-mode" value={m.id} aria-label={m.name} defaultChecked={m.id === "healthy"} />
              <span>
                <b className="j-long">{m.name}</b>
                <b className="j-brief">{m.short}</b>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="j-bar">
          <nav className="j-rail" data-j-rail="" aria-label="Stops on the journey">
            <ol>
              {data.stops.map((s) => (
                <li key={s.id}>
                  <a href={`#stop-${s.id}`} data-j-go="" data-to={s.id} aria-label={s.name}>
                    <span aria-hidden="true">{s.name}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <span className="j-distance" title={W.lengths}>
            <span data-j-distance="" />
            <span data-j-total="" className="j-long" />
          </span>
          <button type="button" className="j-tool" data-nb-open="">
            My questions <b data-nb-count="">0</b>
          </button>
          <button type="button" className="j-tool" data-j-pause="">
            <span>Pause</span>
            <span className="j-long">motion</span>
          </button>
          <button type="button" className="j-tool" popoverTarget="j-about" aria-label="Disclaimer">
            <span className="j-short" aria-hidden="true">i</span>
            <span className="j-long">Disclaimer</span>
          </button>
          <a className="j-tool" href="#days" data-j-go="">
            <span>Skip</span>
            <span className="j-long">the journey</span>
          </a>
        </div>
      </div>

      <div className="j-stage" data-j-stage="" aria-hidden="true">
        <canvas data-j-canvas="" />
        <div className="j-frame" data-j-frame="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-j-still="" src="/journey/opening.webp" width={840} height={1050} alt="" loading="lazy" />
        </div>
        <div className="j-logo" data-j-logo="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/ibd-logo-icon.svg" width={386} height={520} alt="" loading="lazy" />
        </div>
        <div className="j-veil" data-j-veil="" />
      </div>

      <div className="j-story">
        <Scene id="opening" h={100}>
          <div className="j-open">
            <h2 id="t-opening">{W.title}</h2>
            <p>{W.lead}</p>
            <div className="home-actions">
              <a className="btn j-go" href="#stop-duodenum" data-j-go="">
                {W.start}
              </a>
              <a className="btn btn-member" href="#days" data-j-go="">
                {W.find}
              </a>
            </div>
          </div>
        </Scene>

        {data.stops.flatMap((s) => {
          const extra = inside.find(([, i]) => i.after === s.id);
          return [
            <Scene key={s.id} id={s.id} h={165} metres={s.metres}>
              <article className="j-card">
                <h2 id={`t-${s.id}`}>{s.name}</h2>
                <p className="j-plain">{s.plain}</p>
                <G className="j-does">{s.does.text}</G>
                {Object.entries(s.here).map(([m, h]) => (
                  <G key={m} className={`j-text j-here j-text-${m}`}>
                    {h.text}
                  </G>
                ))}
                <details name={`more-${s.id}`} className="j-text j-text-healthy">
                  <summary>What IBD can do here</summary>
                  <G>{s.ibd.text}</G>
                </details>
                <details name={`more-${s.id}`} className="j-ask">
                  <summary>{s.question}</summary>
                  <G>{s.answer.text}</G>
                  <p>
                    <Link href={s.answer.href}>Read more: {s.answer.label}</Link>
                  </p>
                </details>
                <button type="button" className="j-save" data-ask={s.question}>
                  Add to my questions
                </button>
                <DraftNote approved={approved} />
              </article>
            </Scene>,
            extra && (
              <Scene key={extra[0]} id={extra[0]} h={210} stop={s.id}>
                <article className="j-card">
                  <h2 id={`t-${extra[0]}`}>{extra[1].title}</h2>
                  <G className="j-does">{extra[1].text}</G>
                  {MODES.filter((m) => m.id !== "healthy").map((m) => (
                    <p key={m.id} className={`j-text j-here j-text-${m.id}`}>
                      You see a healthy lining here. <Link href={MORE[m.id as keyof typeof MORE]}>Look inside a gut with {m.name.replace(/^[UM]/, (c) => c.toLowerCase())}</Link>.
                    </p>
                  ))}
                </article>
              </Scene>
            ),
          ];
        })}

        <Scene id="compare" h={180}>
          <div className="j-card j-compare" data-j-compare="" data-type="inflamed">
            <h2 id="t-compare" className="sr-only">
              {W.compareTitle}
            </h2>
            <G className="j-text j-text-healthy">{data.compare.healthy.text}</G>
            <G className="j-text j-text-crohns">{data.compare.crohns.text}</G>
            <G className="j-text j-text-uc">{data.compare.uc.text}</G>
            <G className="j-text j-text-mc">{data.compare.mc.text}</G>
            <label className="j-extent">
              How far it reaches
              <input type="range" min={0} max={100} defaultValue={45} data-j-extent="" />
              <small aria-hidden="true">
                <span>Rectum only</span>
                <span>Whole colon</span>
              </small>
            </label>
            <fieldset className="j-modes j-types">
              <legend>Crohn&rsquo;s takes different forms</legend>
              {[
                ["inflamed", "Inflamed"],
                ["narrowed", "Narrowed"],
                ["fistula", "Fistulating"],
              ].map(([v, label]) => (
                <label key={v}>
                  <input type="radio" name="j-type" value={v} defaultChecked={v === "inflamed"} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <div className="j-walls">
              <Wall kind="healthy" />
              <Wall kind="inflamed" caption={data.compare["crohns-inflamed"].text} />
              <Wall kind="narrowed" caption={data.compare["crohns-narrowed"].text} />
              <Wall kind="fistula" caption={data.compare["crohns-fistula"].text} />
              <Wall kind="uc" />
              <Microscope />
            </div>
            <DraftNote approved={approved} />
          </div>
        </Scene>

        <Scene id="home" h={270}>
          <div className="j-open j-close">
            <h2 id="t-home">{W.closing}</h2>
            <p>{W.closing2}</p>
            <div className="home-actions">
              <button type="button" className="btn j-go" data-nb-open="">
                My questions
              </button>
              <Link className="btn btn-member" href="/support/appointment-planner">
                Ideas for questions
              </Link>
            </div>
          </div>
        </Scene>
      </div>

      <Disclaimer />
      <Notebook dialog />
      <JourneyMount />
    </section>
  );
}

/** Opened from the journey itself. */
function Disclaimer() {
  return (
    <div id="j-about" className="j-about" popover="auto" role="dialog" aria-labelledby="j-about-t">
      <h2 id="j-about-t">About this journey</h2>
      <p>
        {W.disclaimer} {W.lengths}
      </p>
      <button type="button" className="btn" popoverTarget="j-about" popoverTargetAction="hide">
        Close
      </button>
    </div>
  );
}
