// Holding home page. docs/PROMPT-HOME.md describes the real one (the journey through the bowel).
import Link from "next/link";

const PATHS = [
  { href: "/support/first-30-days", title: "I was just diagnosed", text: "What to expect, and what to do first." },
  { href: "/learn/flare-warning-signs", title: "I think I am flaring", text: "Signs to watch, and when to call your care team." },
  { href: "/learn/living-with-ibd", title: "I live with IBD", text: "Food, work, travel and everyday life." },
  { href: "/support/caregivers-family", title: "I care for someone", text: "How to help, and how to look after yourself." },
];

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <div>
          <h1>Understand your gut, one step at a time</h1>
          <p>Free, independent education for people living with Crohn&rsquo;s disease and ulcerative colitis, and the people who care for them.</p>
          <div className="home-actions">
            <Link className="btn btn-member" href="/learn/ibd-basics">
              Start with the basics
            </Link>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/ibd-logo-icon.svg" width={300} height={404} alt="" />
      </section>
      <section className="paths" aria-labelledby="paths-t">
        <h2 id="paths-t">What brings you here today?</h2>
        <ul>
          {PATHS.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>
                <strong>{p.title}</strong>
                {p.text}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
