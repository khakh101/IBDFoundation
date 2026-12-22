"use client";
import { useActionState, useState } from "react";
import { signIn, type SignIn } from "@/app/sign-in/actions";

const MESSAGES: Record<SignIn, string> = {
  idle: "",
  sent: "Check your inbox. If the address is right, a login link is on its way. Open it in this browser.",
  invalid: "Please enter a full email address.",
  wrong: "That email address and password do not match.",
  limited: "Too many tries in a short time. Please try again later.",
  error: "We could not log you in. Please try again soon.",
};

export function SignInForm() {
  const [state, action, busy] = useActionState(signIn, "idle");
  const [password, setPassword] = useState(false);
  return (
    <form className="contact" action={action}>
      <label>
        Your email address
        <input name="email" type="email" autoComplete="email" maxLength={254} required />
      </label>
      {password && (
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" maxLength={200} required />
        </label>
      )}
      <button className="btn j-go" type="submit" disabled={busy}>
        {password ? "Log in" : "Email me a login link"}
      </button>
      <p className="news-msg" role="status">
        {MESSAGES[state]}
      </p>
      <button type="button" className="linklike" onClick={() => setPassword(!password)}>
        {password ? "Email me a link instead" : "I have a password"}
      </button>
    </form>
  );
}
