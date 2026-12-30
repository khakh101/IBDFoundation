"use client";
import Link from "next/link";
import { useState } from "react";
import { hasIbd, kitFor, REASONS } from "@/lib/members";
import { done, sendForm, type FormResult } from "@/lib/send-form";

const MESSAGES: Record<FormResult, string> = {
  ok: "Welcome. You are a member now, for one year.",
  mailed: "Welcome. You are a member now, for one year. We have sent you a confirmation by email.",
  limited: "That is a lot of forms in a short time. Please try again in an hour.",
  not_configured: "Membership is not open yet. Please try again soon.",
  error: "Something went wrong and you have not been signed up. Please check the form and try again.",
};

export function JoinForm() {
  const [state, setState] = useState<"idle" | "sending" | FormResult>("idle");
  const [kit, setKit] = useState(true);
  const [reason, setReason] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const on = (n: string) => f.get(n) === "on";
    setState("sending");
    setState(
      await sendForm("/api/join", {
        first: f.get("first"), last: f.get("last"), email: f.get("email"), address: f.get("address"), postcode: f.get("postcode"), reason: f.get("reason"),
        kit, newsletter: on("newsletter"), consent: on("consent"), website: f.get("website"),
      }),
    );
  }

  return (
    <form className="contact join" id="join" onSubmit={submit} aria-labelledby="join-t">
      <h2 id="join-t">Join us</h2>
      {!done(state) && (
        <>
          <div className="contact-row">
            <label>
              Name
              <input name="first" autoComplete="given-name" maxLength={80} required />
            </label>
            <label>
              Surname
              <input name="last" autoComplete="family-name" maxLength={80} required />
            </label>
          </div>
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" maxLength={254} required aria-describedby="join-mail" />
          </label>
          <p id="join-mail" className="contact-hint">You log in with this address, and we write to it when your membership is about to end.</p>
          <label>
            Why are you joining?
            <select name="reason" value={reason} onChange={(e) => setReason(e.target.value)} required>
              <option value="" disabled>
                Please choose
              </option>
              {Object.entries(REASONS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="choice">
            <legend>Would you like the IBD kit? It is free.</legend>
            {reason && (
              <p>
                <strong>In yours:</strong> {kitFor(reason)}.{!hasIbd(reason) && " The toilet card, the radar key and the booklet are for people who have IBD."}
                {reason === "waiting" && " If you are diagnosed later, write to us and we send you those."}
              </p>
            )}
            <p>Our leaflets and charts are also in your account as PDFs, so you can start today and save paper.</p>
            <label>
              <input type="radio" name="kit" checked={kit} onChange={() => setKit(true)} /> Yes, please post it to me
            </label>
            <label>
              <input type="radio" name="kit" checked={!kit} onChange={() => setKit(false)} /> No, thank you
            </label>
          </fieldset>
          <div className="contact-row join-address">
            <label>
              Address{kit ? "" : " (optional)"}
              <textarea name="address" rows={3} autoComplete="street-address" maxLength={400} required={kit} />
            </label>
            <label>
              Postcode{kit ? "" : " (optional)"}
              <input name="postcode" autoComplete="postal-code" maxLength={12} required={kit} />
            </label>
          </div>
          <label className="consent">
            <input type="checkbox" name="newsletter" />
            <span>Send me the newsletter as well, with news that fits why I am joining. I can stop it at any time.</span>
          </label>
          <label className="consent">
            <input type="checkbox" name="consent" required />
            <span>
              I agree that IBD Foundation keeps these details to run my membership. My answers may say something about my health, and I agree to that too. <Link href="/privacy">Privacy Policy</Link>
            </span>
          </label>
          <div className="hp" aria-hidden="true">
            <input name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button className="btn j-go" type="submit" disabled={state === "sending"}>
            Become a member
          </button>
        </>
      )}
      <p className="news-msg" role="status">
        {state in MESSAGES ? MESSAGES[state as FormResult] : ""}
      </p>
      {done(state) && (
        <p>
          <Link className="btn btn-member" href="/sign-in/new">
            Choose a password and log in
          </Link>
        </p>
      )}
    </form>
  );
}
