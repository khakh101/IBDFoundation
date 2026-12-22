"use client";
import Link from "next/link";
import { useState } from "react";
import { done, sendForm, type FormResult } from "@/lib/send-form";

const MESSAGES: Record<FormResult, string> = {
  limited: "That is a lot of signups in a short time. Please try again in an hour.",
  ok: "Thank you. Your address is saved.",
  mailed: "Thank you. Your address is saved, and we have sent you an email. Press the button in it to confirm.",
  not_configured: "Signups are not open yet. Please try again soon.",
  error: "Something went wrong and your address was not saved. Please try again.",
};

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "sending" | FormResult>("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setState(await sendForm("/api/newsletter", { email: f.get("email"), consent: f.get("consent") === "on", website: f.get("website") }));
  }

  return (
    <form onSubmit={submit}>
      {!done(state) && (
        <>
          <label className="sr-only" htmlFor="news-email">
            Email address
          </label>
          <input type="email" name="email" id="news-email" placeholder="Your email address" autoComplete="email" required />
          <button type="submit" disabled={state === "sending"}>
            Sign up
          </button>
          <label className="consent">
            <input type="checkbox" name="consent" required />{" "}
            <span>
              I agree to receive emails from IBD Foundation. If I have an account, they fit what I told you there. <Link href="/privacy">Privacy Policy</Link>
            </span>
          </label>
          <div className="hp" aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>
        </>
      )}
      <p className="news-msg" role="status">
        {state in MESSAGES ? MESSAGES[state as FormResult] : ""}
      </p>
    </form>
  );
}
