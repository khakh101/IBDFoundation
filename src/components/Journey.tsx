// The journey's HTML: a readable article on its own. JourneyMount adds the 3D model and controls.
import Link from "next/link";
import data from "../../content/journey.json";
import { DraftNote } from "./DraftNote";
import { JourneyMount } from "./JourneyMount";
import { Notebook } from "./Notebook";
import "@/journey/journey.css";

const W = data.words;
type Inside = { after: string; title: string; text: string };
const inside = Object.entries(data.inside) as [string, Inside][];

function Scene({ id, h, metres, stop, children }: { id: string; h: number; metres?: number; stop?: string; children: React.ReactNode }) {
  return (
    <section id={`stop-${id}`} className="j-scene" data-scene={id} data-metres={metres} data-stop={stop} style={{ "--h": h } as React.CSSProperties} aria-labelledby={`t-${id}`}>
      <div className="j-stick">{children}</div>
    </section>
  );
}

export function Journey() {
  return (
    <section id="journey" className="journey" aria-label="A journey through the bowel">
      <div className="j-hud">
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
          <a className="j-tool" href="#paths" data-j-go="">
            <span>Skip</span>
            <span className="j-long">the journey</span>
          </a>
        </div>
      </div>

      <div className="j-stage" data-j-stage="" aria-hidden="true">
        <canvas data-j-canvas="" />
        <div className="j-frame" data-j-frame="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-j-still="" src="/journey/opening.webp" width={840} height={1050} alt="" fetchPriority="high" />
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
            <h1 id="t-opening">{W.title}</h1>
            <p>{W.lead}</p>
            <div className="home-actions">
              <a className="btn j-go" href="#stop-duodenum" data-j-go="">
                {W.start}
              </a>
              <a className="btn btn-member" href="#paths" data-j-go="">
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
                <p className="j-does">{s.does.text}</p>
                <details>
                  <summary>What IBD can do here</summary>
                  <p>{s.ibd.text}</p>
                </details>
                <div className="j-ask">
                  <p>&ldquo;{s.question}&rdquo;</p>
                  <button type="button" className="j-save" data-ask={s.question}>
                    Save this question
                  </button>
                </div>
                <DraftNote />
              </article>
            </Scene>,
            extra && (
              <Scene key={extra[0]} id={extra[0]} h={210} stop={s.id}>
                <article className="j-card">
                  <h2 id={`t-${extra[0]}`}>{extra[1].title}</h2>
                  <p className="j-does">{extra[1].text}</p>
                </article>
              </Scene>
            ),
          ];
        })}

        <Scene id="compare" h={180}>
          <div className="j-card j-compare" data-j-compare="" data-mode="crohns">
            <h2 id="t-compare">{W.compareTitle}</h2>
            <fieldset className="j-modes">
              <legend className="sr-only">Show on the model</legend>
              {[
                ["healthy", "Healthy"],
                ["crohns", "Crohn\u2019s disease"],
                ["uc", "Ulcerative colitis"],
              ].map(([v, label]) => (
                <label key={v}>
                  <input type="radio" name="j-mode" value={v} defaultChecked={v === "crohns"} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <p className="j-text j-text-healthy">{data.compare.healthy.text}</p>
            <p className="j-text j-text-crohns">{data.compare.crohns.text}</p>
            <p className="j-text j-text-uc">{data.compare.uc.text}</p>
            <label className="j-extent">
              How far it reaches
              <input type="range" min={0} max={100} defaultValue={45} data-j-extent="" />
              <small aria-hidden="true">
                <span>Rectum only</span>
                <span>Whole colon</span>
              </small>
            </label>
            <Wall />
            <DraftNote />
          </div>
        </Scene>

        <Scene id="home" h={170}>
          <div className="j-open j-close">
            <h2 id="t-home">{W.closing}</h2>
            <p>{W.closing2}</p>
          </div>
        </Scene>
      </div>

      <Notebook dialog />
      <JourneyMount />
    </section>
  );
}

/** A slice of the bowel wall: how deep each condition reaches. */
function Wall() {
  const wave = (y: number) => `M0 ${y} Q20 ${y - 9} 40 ${y} T80 ${y} T120 ${y} T160 ${y} T200 ${y} T240 ${y} T280 ${y} T320 ${y} T360 ${y} T400 ${y}`;
  return (
    <figure className="j-wall">
      <svg viewBox="0 0 400 112" role="img" aria-label="Cross-section of the bowel wall. Crohn's disease can pass through every layer, in patches. Ulcerative colitis stays in the inner lining, without gaps.">
        <defs>
          <pattern id="w-dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill="#A33460" />
            <circle cx="6" cy="6" r="2.2" fill="#E59AB2" />
          </pattern>
          <pattern id="w-bars" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="9" height="9" fill="#A33460" />
            <rect width="3" height="9" fill="#D9809D" />
          </pattern>
        </defs>
        <rect width="400" height="112" fill="#FAF7F5" />
        <path d={`${wave(16)} V112 H0Z`} fill="#F6A3AA" />
        <path d={`${wave(44)} V112 H0Z`} fill="#F9CDCB" />
        <rect y="64" width="400" height="32" fill="#E8808E" />
        <rect y="96" width="400" height="16" fill="#F3C1BE" />
        <g className="w-crohns" fill="url(#w-dots)">
          <path d="M52 14 C70 2 118 2 132 14 C124 50 128 80 118 112 H72 C62 80 60 46 52 14Z" />
          <path d="M208 14 C224 4 258 4 270 14 C262 44 262 66 252 92 C242 100 232 98 226 90 C218 66 216 40 208 14Z" />
        </g>
        <g className="w-uc" fill="url(#w-bars)">
          <path d={`${wave(12)} V41 ${wave(41).slice(1).replace(/^0 41/, "M0 41")} L400 12 L400 41 L0 41Z`} />
        </g>
        <g fontSize="11" fontWeight="600" fill="#1B3A5C" textAnchor="end">
          <text x="392" y="34">Lining</text>
          <text x="392" y="60">Support layer</text>
          <text x="392" y="84">Muscle</text>
          <text x="392" y="108">Outer layer</text>
        </g>
      </svg>
      <figcaption>A slice of the bowel wall, with the inside at the top. Simplified.</figcaption>
    </figure>
  );
}

export function JourneySources() {
  return (
    <p>
      Journey sources:{" "}
      {Object.values(data.sources).map((s, i) => (
        <span key={s.url}>
          {i > 0 && "; "}
          <Link href={s.url}>{s.title}</Link>
        </span>
      ))}
      . {W.lengths}
    </p>
  );
}
