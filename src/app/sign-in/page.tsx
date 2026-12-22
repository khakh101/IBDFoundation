import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ForgetLogin } from "@/components/ForgetLogin";
import { SignInForm } from "@/components/SignInForm";
import { account } from "@/lib/pro";

export const metadata: Metadata = { title: "Log in", description: "Log in to the members' area.", robots: { index: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  if (await account()) redirect("/members");
  return (
    <article className="page">
      <header className="page-head">
        <h1>Log in</h1>
        <p className="lead">For members, professional members and our team. There is no password to remember: we email you a link.</p>
      </header>
      {(await searchParams).link === "expired" && (
        <div className="prose">
          <p role="alert">That link did not work. It may be too old, or it was opened in another browser. Please ask for a new one.</p>
        </div>
      )}
      <ForgetLogin />
      <SignInForm />
      <div className="prose">
        <h2>Not a member yet?</h2>
        <p>
          <Link href="/membership">Membership is free</Link> for people with IBD and those close to them. Doctors, nurses and other professionals can join as <Link href="/professionals/membership">professional members</Link>.
        </p>
      </div>
    </article>
  );
}
