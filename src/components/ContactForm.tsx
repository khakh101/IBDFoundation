"use client";
import Link from "next/link";
import { useState } from "react";
import { done, sendForm, type FormResult } from "@/lib/send-form";

/** What the general form offers. A page about one subject never asks: its form is already about it. */
const TOPICS: Record<string, string> = {
  general: "A general question",
  membership: "My membership",
  letter: "A letter of support",
  event: "An event",
  professional: "Professional membership",
  volunteer: "Volunteering or contributing",
  partner: "Partnership",
  donate: "Donating",
  fundraise: "Fundraising",
  research: "Research",
  story: "Sharing my story",
  correction: "A correction to a page",
  accessibility: "Accessibility",
  privacy: "My personal data",
};

type Subject = { title: string; label: string; hint?: string; button: string; topic?: string };
const SUBJECTS: Record<string, Subject> = {
  general: { title: "Write to us", label: "Your message", button: "Send message" },
  story: { title: "Tell us you are interested", label: "What would you like to share, and how?", hint: "A few lines are enough: writing, a video, or speaking at an event. Please do not send medical records.", button: "Send to the stories team" },
  review: { title: "Leave a review", label: "Your review", hint: "Say whether we may publish it, and under which name.", button: "Send review" },
  event: { title: "Ask about an event, or suggest one", label: "Which event, or what is your idea?", button: "Send" },
  partner: { title: "Talk to us about a partnership", label: "Tell us about your organisation and your idea", button: "Send" },
  professional: { title: "Apply for professional membership", label: "Your profession, where you work and your registration number", hint: "For example GMC, NMC, HCPC or GPhC. We check it on the public register.", button: "Send application" },
  reviewer: { title: "Offer to review our pages", label: "Your profession, registration number and the subjects you could review", button: "Send", topic: "professional" },
  volunteer: { title: "Offer your help", label: "What would you like to do, and how much time do you have?", button: "Send" },
  accessibility: { title: "Report a problem using the site", label: "Which page was it, and what went wrong?", hint: "It helps to know what you use to browse, such as a phone or a screen reader.", button: "Send report" },
  donate: { title: "Tell us you would like to donate", label: "Your message", hint: "Please do not send payment details.", button: "Send" },
  fundraise: { title: "Tell us your idea", label: "What are you planning, and when?", hint: "Say which free materials would help, how many, and your T-shirt size. We ask for your address when we are ready to post them.", button: "Send my idea" },
  research: { title: "Suggest a question, or offer to help", label: "Your question for research, or how you would like to help", button: "Send" },
  letter: { title: "Ask for a letter of support", label: "What is the letter for, who is it addressed to, and when do you need it?", hint: "Please leave out medical details for now.", button: "Ask for a letter" },
};

const MESSAGES: Record<FormResult, string> = {
  ok: "Thank you. Your message has reached us.",
  mailed: "Thank you. Your message has reached us, and we have sent you a confirmation by email.",
  limited: "That is a lot of messages in a short time. Please try again in an hour.",
  not_configured: "This form is not open yet. Please try again soon.",
  error: "Something went wrong and your message was not sent. Please try again.",
};

export function ContactForm({ topic }: { topic: string }) {
  const subject = SUBJECTS[topic];
  if (!subject) throw new Error(`There is no contact form called ${topic}`);
  const [state, setState] = useState<"idle" | "sending" | FormResult>("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setState(
      await sendForm("/api/contact", {
        topic: f.get("topic") ?? subject.topic ?? topic, name: f.get("name"), email: f.get("email"), message: f.get("message"), consent: f.get("consent") === "on", website: f.get("website"),
      }),
    );
  }

  return (
    <form className="contact" onSubmit={submit} aria-labelledby="contact-t">
      <h2 id="contact-t">{subject.title}</h2>
      {!done(state) && (
        <>
          <p className="contact-warn">We cannot give medical advice, and nobody watches this inbox around the clock. If you feel very unwell, call NHS 111 or see <Link href="/urgent-help">urgent help</Link>.</p>
          {topic === "general" && (
            <label>
              What is it about?
              <select name="topic" defaultValue="general">
                {Object.entries(TOPICS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          )}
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
            {subject.label}
            <textarea name="message" rows={6} maxLength={4000} required aria-describedby="contact-hint" />
          </label>
          <p id="contact-hint" className="contact-hint">{subject.hint ?? "Please leave out details about your health that we do not need."}</p>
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
            {subject.button}
          </button>
        </>
      )}
      <p className="news-msg" role="status">
        {state in MESSAGES ? MESSAGES[state as FormResult] : ""}
      </p>
    </form>
  );
}
