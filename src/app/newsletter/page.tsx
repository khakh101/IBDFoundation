// Where the links in our emails lead. Nothing happens until the button is pressed, because mail filters open every link.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { grant, wishFrom } from "@/lib/newsletter-link";

export const metadata: Metadata = { title: "Newsletter", robots: { index: false }, referrer: "no-referrer" };

type Query = { do?: string; who?: string; key?: string; done?: string };

export default async function Newsletter({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const w = wishFrom(q);
  async function press() {
    "use server";
    const again = wishFrom(q);
    redirect(`/newsletter?done=${again && (await grant(again)) ? again.wish : "failed"}`);
  }
  const [title, lead] =
    q.done === "join" ? ["You are on the list", "Thank you. The next newsletter comes to you."]
    : q.done === "stop" ? ["Stopped", "You will not get our newsletter any more."]
    : !w ? ["This link did not work", "It may be incomplete. You can sign up at the bottom of every page, or write to us."]
    : w.wish === "join" ? ["One last step", `Shall we send our newsletter to ${w.email}?`]
    : ["Stop the newsletter", `We will no longer write to ${w.email}.`];
  return (
    <article className="page">
      <header className="page-head">
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
      </header>
      {w ? (
        <form action={press}>
          <button className="btn j-go">{w.wish === "join" ? "Yes, sign me up" : "Stop these emails"}</button>
        </form>
      ) : (
        <p>
          <Link href={q.done ? "/" : "/contact"}>{q.done ? "To the home page" : "Contact us"}</Link>
        </p>
      )}
    </article>
  );
}
