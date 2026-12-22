import type { Metadata } from "next";
import Link from "next/link";
import { Journey, JourneySources } from "@/components/Journey";
import home from "../../content/home.json";

export const metadata: Metadata = { title: { absolute: "IBD Foundation | Understand Crohn’s disease and ulcerative colitis" } };

export default function Home() {
  const { paths, days, learn, trust, pro, involved } = home;
  return (
    <>
      <Journey />

      <section className="h-paths" id="paths" aria-labelledby="paths-t">
        <h2 id="paths-t">{paths.title}</h2>
        <ul>
          {paths.items.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </Link>
              {p.urgent && (
                <p className="h-urgent">
                  Severe pain, fever or heavy bleeding? <Link href="/urgent-help">Get urgent help</Link>
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="h-days" aria-labelledby="days-t">
        <div className="h-days-in">
          <div className="h-days-head">
            <h2 id="days-t">{days.title}</h2>
            <p>{days.text}</p>
            <Link className="btn btn-member" href="/support/first-30-days">
              {days.link}
            </Link>
          </div>
          <ol>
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
        <Link className="btn h-pro-btn" href="/professionals/for-my-patient">
          {pro.link}
        </Link>
      </section>

      <section className="h-involved" aria-labelledby="inv-t">
        <h2 id="inv-t">{involved.title}</h2>
        <p>{involved.text}</p>
        <div className="home-actions">
          <Link className="btn btn-member" href="/membership">
            Become a Member
          </Link>
          <Link className="btn btn-member" href="/volunteer">
            Volunteer
          </Link>
        </div>
      </section>

      <div className="h-sources">
        <JourneySources />
      </div>
    </>
  );
}
