"use client";
import Link from "next/link";
import { useState } from "react";

const MESSAGES = {
  done: "Thank you. Your address is saved, and we will email you to confirm it before sending anything else.",
  not_configured: "Signups are not open yet. Please try again soon.",
  error: "Something went wrong and your address was not saved. Please try again.",
};

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "sending" | keyof typeof MESSAGES>("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: f.get("email"), consent: f.get("consent") === "on", website: f.get("website") }),
      });
      setState(res.ok ? "done" : res.status === 503 ? "not_configured" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <form onSubmit={submit}>
      {state !== "done" && (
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
              I agree to receive emails from IBD Foundation. <Link href="/privacy">Privacy Policy</Link>
            </span>
          </label>
          <div className="hp" aria-hidden="true">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>
        </>
      )}
      <p className="news-msg" role="status">
        {state in MESSAGES ? MESSAGES[state as keyof typeof MESSAGES] : ""}
      </p>
    </form>
  );
}
