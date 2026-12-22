import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PasswordForm } from "@/components/SignInForm";
import { account } from "@/lib/pro";

export const metadata: Metadata = { title: "Your new password", robots: { index: false }, referrer: "no-referrer" };

/** Reached from the email, with a key, or by somebody who is logged in already. */
export default async function Password({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  const link = typeof key === "string" ? key : undefined;
  const me = link ? null : await account();
  if (!link && !me) redirect("/sign-in/new");
  return (
    <article className="page">
      <header className="page-head">
        <h1>Your new password</h1>
        <p className="lead">{me ? `For ${me.email}. ` : ""}From now on you log in with your email address and this password.</p>
      </header>
      <PasswordForm link={link} />
    </article>
  );
}
