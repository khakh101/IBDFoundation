import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/sign-in/actions";
import { MemberDetails } from "@/components/MemberDetails";
import { day, daysUntil, today } from "@/lib/members";
import { account } from "@/lib/pro";
import { leave, renew } from "./actions";

export const metadata: Metadata = { title: "Members' area", robots: { index: false } };

export default async function Members() {
  const me = await account();
  if (!me) redirect("/sign-in");
  const { member: m, until, role } = me;
  const left = m ? daysUntil(m.renews_on) : 0;
  const paid = !!until && until >= today();

  return (
    <article className="page">
      <header className="page-head">
        <h1>{m ? `Hello, ${m.first_name}` : "Your account"}</h1>
        <p className="page-review">
          Logged in as {me.email}.
          {m && left >= 0 && ` Member until ${day(m.renews_on)}.`}
          {paid && ` Professional membership until ${day(until)}.`}
        </p>
      </header>

      {m && left <= 60 && (
        <section className="renew" aria-labelledby="renew-t">
          <h2 id="renew-t">{left < 0 ? "Your membership has ended" : `Your membership ends on ${day(m.renews_on)}`}</h2>
          <p>Renewing is free. A donation is welcome, and it helps us send more kits and print more leaflets.</p>
          <div className="home-actions">
            <form action={renew}>
              <button className="btn j-go">Renew for a year, free</button>
            </form>
            <Link className="btn btn-member" href="/donate">
              Make a donation
            </Link>
          </div>
        </section>
      )}

      {m && left >= 0 && (
        <section aria-labelledby="card-t">
          <h2 id="card-t" className="sr-only">
            Your membership card
          </h2>
          <div className="mcard">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/ibd-logo-icon.svg" width={54} height={73} alt="" />
            <p className="mcard-ask">Please help. I have a medical condition and need to use a toilet urgently.</p>
            <p>
              <strong>
                {m.first_name} {m.last_name}
              </strong>
              Member of IBD Foundation until {day(m.renews_on)}
            </p>
          </div>
          <p className="hint">Your card on your phone. Show it in a shop or café. They do not have to say yes, but many do.</p>
        </section>
      )}

      <ul className="pro-list" aria-label="Your pages">
        {m && (
          <>
            <Tile href="/members/booklet" title="What you need to know" text="The booklet from the welcome kit, to read or print." />
            <Tile href="/support/appointment-planner" title="Appointment planner" text="Write down your three most important questions." />
            <Tile href="/support/letter-of-support" title="Letter of support" text="For a Blue Badge, PIP, work or school." />
            <Tile href="/community/events" title="Events" text="Talks and meet-ups, online and in person." />
            <Tile href="/community/stories" title="Share your story" text="Write, film or speak. We help you do it." />
          </>
        )}
        {until && <Tile href="/professionals/library" title="Professional library" text={paid ? "Calculators, medicines, treatment steps and guidelines, with references." : `Your membership ended on ${day(until)}.`} />}
        {role && <Tile href="/staff" title="Moderation" text={role === "admin" ? "Feedback, messages, members and kits to post." : "What readers say about our pages."} />}
      </ul>

      {!m && (
        <div className="prose">
          <p>
            This address is not in our free membership{until ? " as well" : ""}. <Link href="/membership">Join, and the members&rsquo; pages open here.</Link>
          </p>
        </div>
      )}

      {m && (
        <>
          <section className="page-block" aria-labelledby="details-t">
            <h2 id="details-t">Your details</h2>
            {m.kit_sent_on ? <p>Your welcome kit was posted on {day(m.kit_sent_on)}.</p> : m.wants_kit && <p>Your welcome kit is on our list to post.</p>}
            <MemberDetails member={m} />
          </section>
          <details className="leave">
            <summary>Leave the foundation</summary>
            <form action={leave}>
              <label className="consent">
                <input type="checkbox" name="sure" required />
                <span>Yes, end my membership and delete my details, including my newsletter address.</span>
              </label>
              <button className="btn btn-member">Leave</button>
            </form>
          </details>
        </>
      )}
      <form action={signOut} className="signout">
        <button className="btn btn-member" type="submit">
          Log out
        </button>
      </form>
    </article>
  );
}

function Tile({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <li>
      <Link href={href}>
        <strong>{title}</strong>
        <span>{text}</span>
      </Link>
    </li>
  );
}
