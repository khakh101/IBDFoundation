"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { choosePassword, sendLink, signIn, type Choice, type Link as LinkState, type SignIn } from "@/app/sign-in/actions";

const LOGIN: Record<SignIn, string> = {
  idle: "",
  invalid: "Please enter a full email address.",
  wrong: "That email address and password do not match. First time here? Then choose a password first.",
  limited: "Too many tries in a short time. Please try again later.",
  error: "We could not log you in. Please try again soon.",
};

export function SignInForm() {
  const [state, action, busy] = useActionState(signIn, "idle");
  return (
    <form className="contact" action={action}>
      <label>
        Your email address
        <input name="email" type="email" autoComplete="username" maxLength={254} required />
      </label>
      <Password current />
      <button className="btn j-go" type="submit" disabled={busy}>
        Log in
      </button>
      <p className="news-msg" role="status">
        {LOGIN[state]}
      </p>
      <p>
        <Link href="/sign-in/new">First time here, or forgotten your password?</Link>
      </p>
    </form>
  );
}

const LINK: Record<LinkState, string> = {
  idle: "",
  sent: "Check your inbox. If the address is right, a link is on its way.",
  invalid: "Please enter a full email address.",
  limited: "Too many tries in a short time. Please try again later.",
  error: "We could not send the email. Please try again soon.",
};

export function LinkForm() {
  const [state, action, busy] = useActionState(sendLink, "idle");
  return (
    <form className="contact" action={action}>
      <label>
        Your email address
        <input name="email" type="email" autoComplete="username" maxLength={254} required />
      </label>
      <button className="btn j-go" type="submit" disabled={busy}>
        Send me a link
      </button>
      <p className="news-msg" role="status">
        {LINK[state]}
      </p>
    </form>
  );
}

const CHOICE: Record<Choice["say"], string> = {
  idle: "",
  short: "Please use between 10 and 72 characters.",
  weak: "That password is too easy to guess. Please choose another.",
  expired: "That link is too old or has been used.",
  error: "That did not work. Please try again soon.",
};

export function PasswordForm({ link }: { link?: string }) {
  const [state, action, busy] = useActionState(choosePassword, { say: "idle" });
  return (
    <form className="contact" action={action}>
      <input type="hidden" name="key" value={link ?? ""} />
      <Password />
      <p className="contact-hint">At least 10 characters. Three words in a row are easy to remember and hard to guess.</p>
      <button className="btn j-go" type="submit" disabled={busy}>
        Save and go to my account
      </button>
      <p className="news-msg" role="status">
        {CHOICE[state.say]} {state.say === "expired" && <Link href="/sign-in/new">Ask for a new one</Link>}
      </p>
    </form>
  );
}

function Password({ current = false }: { current?: boolean }) {
  const [seen, setSeen] = useState(false);
  return (
    <>
      <label>
        {current ? "Password" : "New password"}
        <input name="password" type={seen ? "text" : "password"} autoComplete={current ? "current-password" : "new-password"} minLength={current ? undefined : 10} maxLength={current ? 200 : 72} required />
      </label>
      <label className="consent">
        <input type="checkbox" checked={seen} onChange={(e) => setSeen(e.target.checked)} />
        <span>Show password</span>
      </label>
    </>
  );
}
