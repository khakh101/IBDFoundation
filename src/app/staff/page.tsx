// The team desk. Everybody sees the parts a founder gave them.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { signOut } from "@/app/sign-in/actions";
import { ChatDesk } from "@/components/ChatDesk";
import { day } from "@/lib/members";
import { account } from "@/lib/pro";
import { can, PARTS, type Part } from "@/lib/staff";
import { FeedbackList, MemberList, MessageList, ProList, RequestList } from "./lists";
import { Newsletter } from "./newsletter";
import { Numbers } from "./numbers";
import { Reviews } from "./reviews";
import { Team } from "./team";

export const metadata: Metadata = { title: "Team desk", robots: { index: false } };

export default async function Staff({ searchParams }: { searchParams: Promise<{ show?: string; done?: string; edit?: string; said?: string; profile?: string }> }) {
  const me = await account();
  if (!me) redirect("/sign-in");
  const staff = me.staff;
  if (!staff) notFound();
  const tabs = [...Object.entries(PARTS).map(([id, p]) => ({ id: id as Part, name: p.tab })), { id: "team" as Part, name: "Team" }].filter((t) => can(staff, t.id));
  const q = await searchParams;
  const show = tabs.find((t) => t.id === q.show)?.id ?? tabs[0]?.id;
  const done = q.done === "1";

  return (
    <article className="page">
      <header className="page-head">
        <h1>Team desk</h1>
        <p className="page-review">
          Logged in as {me.email}. {staff.founder ? "Founder account, without an end." : staff.expires_on ? `Your access ends on ${day(staff.expires_on)}.` : ""}
        </p>
      </header>
      <nav className="tabs" aria-label="Team desk">
        {tabs.map((t) => (
          <Link key={t.id} href={`/staff?show=${t.id}`} aria-current={show === t.id ? "page" : undefined}>
            {t.name}
          </Link>
        ))}
      </nav>
      {!show && <p>You have no tasks here yet. Ask a founder to give you some.</p>}
      {(show === "feedback" || show === "messages") && (
        <p>
          <Link href={`/staff?show=${show}${done ? "" : "&done=1"}`}>{done ? "Show what is waiting" : "Show what is done"}</Link>
        </p>
      )}
      {show === "numbers" && <Numbers me={me} />}
      {show === "chat" && <ChatDesk />}
      {show === "feedback" && <FeedbackList me={me} done={done} />}
      {show === "messages" && <MessageList me={me} done={done} />}
      {show === "members" && <MemberList me={me} />}
      {show === "professionals" && <ProList me={me} />}
      {show === "materials" && <RequestList me={me} />}
      {show === "newsletter" && <Newsletter me={me} />}
      {show === "review" && <Reviews me={me} said={q.said} profile={q.profile === "1"} />}
      {show === "team" && <Team me={me} edit={q.edit} />}
      <form action={signOut} className="signout home-actions">
        <Link className="btn btn-member" href="/sign-in/password">
          Change password
        </Link>
        <button className="btn btn-member">Log out</button>
      </form>
    </article>
  );
}
