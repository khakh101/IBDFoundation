import Link from "next/link";
import { LEGAL, MENU, outsideOnly } from "@/lib/navigation";
import { HideEmergency, ShowEmergency } from "./EmergencyControls";
import { CookieSettings } from "./Cookies";
import { NewsletterForm } from "./NewsletterForm";

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-cards">
          <section className="emergency-card" aria-labelledby="em-title">
            <h2 id="em-title">Urgent Help</h2>
            <p>Severe pain, fever or heavy bleeding? In an emergency call 999 or go to A&amp;E. For urgent medical help call NHS 111.</p>
            <Link href="/urgent-help">What to do in an emergency</Link>
            <HideEmergency />
          </section>
          <section className="news-card" aria-labelledby="news-title">
            <h2 className="foot-h" id="news-title">
              Get our newsletter
            </h2>
            <p>Clear, trusted IBD updates by email. Free, and you can unsubscribe at any time.</p>
            <NewsletterForm />
          </section>
        </div>

        <div className="foot-grid">
          {MENU.map((m) => (
            <nav key={m.id} className={`foot-${m.id}`} aria-labelledby={`f-${m.id}`}>
              <h2 className="foot-h" id={`f-${m.id}`}>
                {m.label}
              </h2>
              <div className="foot-groups">
                {[...m.groups, ...(m.id === "about" ? [{ title: "Small Print", links: LEGAL }] : [])].map((g, i) => (
                  <div key={i}>
                    {g.title && <h3>{g.title}</h3>}
                    <ul>
                      {g.links.map((l) => (
                        <li key={l.href} className={outsideOnly(l)}>
                          <Link href={l.href}>{l.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </nav>
          ))}
        </div>

        <div className="foot-legal">
          <p>
            <strong>Medical disclaimer:</strong> All content is general education only and is not a substitute for advice from your own gastroenterologist or healthcare team.
          </p>
          <p>
            <strong>Independence:</strong> IBD Foundation is an independent, free patient education resource. It is not affiliated with any other organisation using a similar name. We do not accept pharmaceutical or medical device industry funding.
          </p>
          <p>&copy; 2026 IBD Foundation. All rights reserved.</p>
          <p>
            <CookieSettings />
          </p>
          <p className="show-emergency">
            <ShowEmergency />
          </p>
        </div>
      </div>
    </footer>
  );
}
