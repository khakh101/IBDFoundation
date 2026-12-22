import type { Metadata } from "next";
import Link from "next/link";
import { LinkForm } from "@/components/SignInForm";

export const metadata: Metadata = { title: "Choose a password", robots: { index: false } };

export default async function NewPassword({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  return (
    <article className="page">
      <header className="page-head">
        <h1>Choose a password</h1>
        <p className="lead">For your first login, or if you have forgotten your password. We email you a link once, so that we know the address is yours.</p>
      </header>
      {(await searchParams).link === "expired" && (
        <div className="prose">
          <p role="alert">That link did not work. It may be too old, or it was opened in another browser. Please ask for a new one.</p>
        </div>
      )}
      <LinkForm />
      <div className="prose">
        <p>
          <Link href="/sign-in">Back to log in</Link>
        </p>
      </div>
    </article>
  );
}
