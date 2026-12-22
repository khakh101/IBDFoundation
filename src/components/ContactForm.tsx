"use client";
import Link from "next/link";
import { useState } from "react";
import { sendForm, type FormResult } from "@/lib/send-form";

const TOPICS: Record<string, string> = {
  general: "A general question",
  membership: "Becoming a member",
  gift: "Giving a membership to someone",
  hardship: "I cannot afford a membership",
  letter: "A letter of support",
  event: "An event",
  review: "A review of the foundation",
  professional: "Professional membership",
  volunteer: "Volunteering or contributing",
  partner: "Partnership",
  donate: "Donating",
  story: "Sharing my story",
  correction: "A correction to a page",
  accessibility: "Accessibility",
  privacy: "My personal data",
};

const MESSAGES: Record<FormResult, string> = {
  ok: "Thank you. Your message has reached us.",
  limited: "That is a lot of messages in a short time. Please try again in an hour.",
  not_configured: "This form is not open yet. Please try again soon.",
  error: "Something went wrong and your message was not sent. Please try again.",
};

export function ContactForm({ topic }: { topic: string }) {
  const [state, setState] = useState<"idle" | "sending" | FormResult>("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setState(
      await sendForm("/api/contact", {
        topic: f.get("topic"), name: f.get("name"), email: f.get("email"), message: f.get("message"), consent: f.get("consent") === "on", website: f.get("website"),
      }),
    );
  }

  return (
    <form className="contact" onSubmit={submit} aria-labelledby="contact-t">
      <h2 id="contact-t">Write to us</h2>
      {state !== "ok" && (
        <>
          <p className="contact-warn">We cannot give medical advice, and nobody watches this inbox around the clock. If you feel very unwell, call NHS 111 or see <Link href="/urgent-help">urgent help</Link>.</p>
          <label>
            What is it about?
            <select name="topic" defaultValue={topic}>
              {Object.entries(TOPICS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <div className="contact-row">
            <label>
              Your name
              <input name="name" autoComplete="name" maxLength={120} required />
            </label>
            <label>
              Your email address
              <input name="email" type="email" autoComplete="email" maxLength={254} required />
            </label>
          </div>
          <label>
            Your message
            <textarea name="message" rows={6} maxLength={4000} required aria-describedby="contact-hint" />
          </label>
          <p id="contact-hint" className="contact-hint">Please leave out details about your health that we do not need.</p>
          <label className="consent">
            <input type="checkbox" name="consent" required />
            <span>
              I agree that IBD Foundation keeps this message in order to answer it. <Link href="/privacy">Privacy Policy</Link>
            </span>
          </label>
          <div className="hp" aria-hidden="true">
            <input name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button className="btn j-go" type="submit" disabled={state === "sending"}>
            Send message
          </button>
        </>
      )}
      <p className="news-msg" role="status">
        {state in MESSAGES ? MESSAGES[state as FormResult] : ""}
      </p>
    </form>
  );
}
