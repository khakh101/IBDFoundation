"use client";
import { useActionState } from "react";
import { signIn, type SignIn } from "@/app/professionals/actions";

const MESSAGES: Record<SignIn, string> = {
  idle: "",
  sent: "Check your inbox. If the address is right, a sign-in link is on its way. Open it in this browser.",
  invalid: "Please enter a full email address.",
  limited: "Too many links in a short time. Please try again later.",
  error: "We could not send the link. Please try again soon.",
};

export function SignInForm() {
  const [state, action, busy] = useActionState(signIn, "idle");
  return (
    <form className="contact" action={action}>
      <label>
        Your email address
        <input name="email" type="email" autoComplete="email" maxLength={254} required />
      </label>
      <button className="btn j-go" type="submit" disabled={busy}>
        Email me a sign-in link
      </button>
      <p className="news-msg" role="status">
        {MESSAGES[state]}
      </p>
    </form>
  );
}
