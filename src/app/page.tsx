import type { Metadata } from "next";
import Link from "next/link";
import { Art, type ArtName } from "@/components/KitArt";
import { Crowd, NextCrowd } from "@/components/Crowd";
import { Journey } from "@/components/Journey";
import { DaysMount } from "@/components/DaysMount";
import { outsideOnly } from "@/lib/navigation";
import home from "../../content/home.json";

export const metadata: Metadata = { title: { absolute: "IBD Foundation | Support from the day of your diagnosis" } };

export default function Home() {
  const { hero, how, paths, days, learn, trust, pro, involved } = home;
  return (
    <>
      <section className="h-hero" aria-labelledby="hero-t">
        <div className="h-hero-in">
          <div className="h-hero-text">
            <h1 id="hero-t">{hero.title}</h1>
            <p className="h-hero-source">
              <button type="button" className="gl gl-more" aria-expanded="false" data-term={hero.info.title} data-text={hero.info.text}>
                <i aria-hidden="true">i</i> <span>{hero.info.title}</span>
              </button>
            </p>
            <p className="h-hero-lead">{hero.text}</p>
            <div className="home-actions">
              <Link className="btn j-go" href="/support/first-30-days">
                {hero.start}
              </Link>
              <Link className="btn btn-member when-out" href="/join">
                {hero.join}
              </Link>
            </div>
            <p className="h-hero-ibd">{hero.ibd}</p>
          </div>
          <Crowd label={hero.art} />
        </div>
      </section>

      <section className="h-how" aria-labelledby="how-t">
        <h2 id="how-t">{how.title}</h2>
        <ul>
          {how.items.map((h) => (
            <li key={h.title}>
              <Art name={h.art as ArtName} />
              <h3>{h.title}</h3>
              <p>{h.text}</p>
              <Link className={outsideOnly({ label: h.link, href: h.href })} href={h.href}>
                {h.link}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="h-paths" id="paths" aria-labelledby="paths-t">
        <h2 id="paths-t">{paths.title}</h2>
        <ul>
          {paths.items.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Journey />

      <section className="h-days" id="days" aria-labelledby="days-t">
        <div className="h-days-in">
          <div className="h-days-head">
            <h2 id="days-t">{days.title}</h2>
            <p>{days.text}</p>
            <Link className="btn btn-member" href="/support/first-30-days">
              {days.link}
            </Link>
          </div>
          <ol className="days" data-days="">
            <DaysMount />
            {days.weeks.map((w) => (
              <li key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="h-learn" aria-labelledby="learn-t">
        <h2 id="learn-t">{learn.title}</h2>
        <ul>
          {learn.items.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>
                <strong>{l.title}</strong>
                <span>{l.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="h-trust" aria-labelledby="trust-t">
        <div>
          <h2 id="trust-t">{trust.title}</h2>
          <p>{trust.text}</p>
          <p>
            <Link href="/team/editorial-policy">How we work</Link>
          </p>
        </div>
        <dl>
          {trust.points.map((p) => (
            <div key={p.title}>
              <dt>{p.title}</dt>
              <dd>{p.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="h-pro" aria-labelledby="pro-t">
        <div>
          <h2 id="pro-t">{pro.title}</h2>
          <p>{pro.text}</p>
        </div>
        <Link className="btn h-pro-btn" href="/professionals/membership">
          {pro.link}
        </Link>
      </section>

      <section className="h-involved" aria-labelledby="inv-t">
        <div className="h-involved-in">
          <h2 id="inv-t">{involved.title}</h2>
          <p className="next-lead">{involved.text}</p>
          <ul className="next-ways">
            {involved.ways.map((w) => (
              <li key={w.id} className={w.id === "join" ? "to-join when-out" : `to-${w.id}`}>
                <Link href={w.href}>
                  <Art name={w.art as ArtName} />
                  <strong>{w.title}</strong>
                  <span>{w.text}</span>
                  <em>{w.link}</em>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <NextCrowd label={involved.art} you={involved.you} />
      </section>
    </>
  );
}
