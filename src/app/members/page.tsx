// The account of patients, carers and supporters. Professionals and staff have their own places,
// so they are sent on; only someone who also joined as a member stays here.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/sign-in/actions";
import { MemberCard } from "@/components/MemberCard";
import { day, daysUntil, endless } from "@/lib/members";
import { account } from "@/lib/pro";
import { wallets } from "@/lib/wallet";
import { KeepHistory } from "@/components/tools/Keep";
import { renew } from "./actions";
import { mySaves } from "./keep";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default async function Members() {
  const me = await account();
  if (!me) redirect("/sign-in");
  const { member: m, until, staff } = me;
  if (!m && staff) redirect("/staff");
  if (!m && until) redirect("/professionals/library");
  const kept = m && (await mySaves());
  const left = m ? daysUntil(m.renews_on) : 0;

  return (
    <article className="page">
      <header className="page-head">
        <h1>{m ? `Hello, ${m.first_name}` : "Your account"}</h1>
        <p className="page-review">
          Logged in as {me.email}.{m && left >= 0 && ` ${endless(m.renews_on) ? "Founder account, without an end." : `Member until ${day(m.renews_on)}.`}`}
        </p>
      </header>

      {m ? (
        <>
          {left <= 60 && (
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

          {m.reason === "ibd" && left >= 0 && <MemberCard name={`${m.first_name} ${m.last_name}`} until={endless(m.renews_on) ? null : day(m.renews_on)} wallet={wallets()} />}

          {kept && <KeepHistory kept={kept} />}

          <h2>Tools</h2>
          <ul className="pro-list">
            <Tile href="/members/medicines" title="How to take my medicines" text="Milk, meals, missed doses, and what not to mix." />
            <Tile href="/members/foods" title="Foods and vitamins" text="Iron, B12, vitamin D and more: where to find them." />
            <Tile href="/members/diary" title="Stool diary" text="A calendar of your days: how often, which type, blood, pain." />
            <Tile href="/members/bmi" title="BMI and weight tracker" text="See how your weight changes, and when to tell your team." />
            <Tile href="/members/chat" title="Live chat" text="Write to our volunteers." />
            <Tile href="/members/questions" title="My questions" text="What you want to ask your doctor or IBD nurse, and what they said." />
            <Tile href="/learn/stool-chart" title="Stool chart" text="The seven types, drawn." />
            <Tile href="/support/appointment-planner" title="Appointment planner" text="Ideas for what to ask, by situation." />
            <Tile href="/support/letter-of-support" title="Letter of support" text="For a Blue Badge, PIP, work or school." />
          </ul>
          <h2>Your membership</h2>
          <ul className="pro-list">
            <Tile href="/members/leaflets" title="Leaflets and charts" text="PDFs to type into or print: your condition, stool charts, flare plan, emergency card." />
            <Tile href="/members/booklet" title="What you need to know" text="The booklet from the IBD kit, to read or print." />
            <Tile href="/community/events" title="Events" text="Talks and meet-ups, online and in person." />
            <Tile href="/members/details" title="My details" text="Address, IBD kit, newsletter, leaving." />
          </ul>
          {(until || staff) && (
            <p>
              You also have {until && <Link href="/professionals/library">a professional account</Link>}
              {until && staff && " and "}
              {staff && <Link href="/staff">a team account</Link>}.
            </p>
          )}
        </>
      ) : (
        <div className="prose">
          <p>There is no membership for this address yet. To join, log out and fill in the form on our membership page.</p>
        </div>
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
