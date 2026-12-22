import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "../actions";
import { SignInForm } from "@/components/SignInForm";
import { membership } from "@/lib/pro";

export const metadata: Metadata = { title: "Sign in for professionals", description: "Sign in to the members' library for healthcare professionals.", robots: { index: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { email, active } = await membership();
  return (
    <article className="page">
      <header className="page-head">
        <h1>Sign in for professionals</h1>
        <p className="lead">There is no password. We email you a link that signs you in.</p>
      </header>
      <div className="prose">
        {(await searchParams).link === "expired" && !email && <p role="alert">That link did not work. It may be too old, or it was opened in another browser. Please ask for a new one.</p>}
        {email && (
          <>
            <p>
              You are signed in as <strong>{email}</strong>. {active ? <Link href="/professionals/library">Go to the library</Link> : <Link href="/professionals/library">See your membership</Link>}
            </p>
            <form action={signOut}>
              <button className="btn btn-member" type="submit">
                Sign out
              </button>
            </form>
          </>
        )}
      </div>
      {!email && <SignInForm />}
      <div className="prose">
        <p>
          Not a member yet? <Link href="/professionals/membership">See what membership includes</Link>.
        </p>
      </div>
    </article>
  );
}
