import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ForgetLogin } from "@/components/ForgetLogin";
import { SignInForm } from "@/components/SignInForm";
import { account } from "@/lib/pro";

export const metadata: Metadata = { title: "Log in", description: "Log in to the members' area.", robots: { index: false } };

export default async function SignInPage() {
  if (await account()) redirect("/members");
  return (
    <article className="page">
      <header className="page-head">
        <h1>Log in</h1>
        <p className="lead">For members, professional members and our team. Use your email address and password.</p>
      </header>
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
