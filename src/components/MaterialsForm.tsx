"use client";
import { startTransition, useActionState, useState } from "react";
import { askMaterials, type Asked } from "@/app/professionals/materials/actions";
import { MATERIALS, MOST, share, type Amounts, type MaterialRequest } from "@/lib/materials";
import { Art } from "./KitArt";

const MESSAGES: Record<Asked, string> = {
  idle: "",
  ok: "Thank you. We have your request and will contact you to confirm it.",
  mailed: "Thank you. We have your request and will contact you to confirm it. A copy is on its way to your email.",
  empty: "Please choose at least one item.",
  invalid: "Please check your details. Every field is needed, and the phone number has to be a full one.",
  limited: "You have sent five requests today. Please try again tomorrow, or write to us.",
  closed: "Your membership is not active, so we could not take this request.",
  error: "That was not sent. Please try again.",
};
const NOTHING: Amounts = { packs: 0, booklets: 0, lanyards: 0, pins: 0 };

export function MaterialsForm({ email, last }: { email: string; last?: MaterialRequest }) {
  const [state, action, busy] = useActionState(askMaterials, "idle");
  const [n, setN] = useState(NOTHING);
  const [part, setPart] = useState(0);
  const set = (id: keyof Amounts, to: number) => setN({ ...n, [id]: Math.min(MOST, Math.max(0, Math.round(to) || 0)) });
  if (state === "ok" || state === "mailed")
    return (
      <p className="asked" role="status">
        {MESSAGES[state]}
      </p>
    );

  // sent by hand, because React empties a form after its action and a refused request should stay filled in
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => action(form));
  }

  return (
    <form className="contact ask-for" onSubmit={submit}>
      <h2>What do you need?</h2>
      <ul className="shelf">
        {MATERIALS.map((m) => (
          <li key={m.id} data-on={n[m.id] > 0 || undefined}>
            <Art name={m.id} />
            <div>
              <h3 id={`n-${m.id}`}>{m.name}</h3>
              <p>{m.text}</p>
            </div>
            <div className="count" role="group" aria-labelledby={`n-${m.id}`}>
              <button type="button" aria-label={`5 fewer ${m.name.toLowerCase()}`} onClick={() => set(m.id, n[m.id] - 5)} disabled={!n[m.id]}>
                &minus;
              </button>
              <input name={m.id} aria-label={`How many ${m.name.toLowerCase()}`} inputMode="numeric" value={n[m.id]} onChange={(e) => set(m.id, Number(e.target.value.replace(/\D/g, "")))} onFocus={(e) => e.target.select()} />
              <button type="button" aria-label={`5 more ${m.name.toLowerCase()}`} onClick={() => set(m.id, n[m.id] + 5)} disabled={n[m.id] >= MOST}>
                +
              </button>
            </div>
          </li>
        ))}
      </ul>

      <h2>Where should it go?</h2>
      <div className="contact-row">
        <label>
          Name
          <input name="first" autoComplete="given-name" maxLength={80} defaultValue={last?.first_name} required />
        </label>
        <label>
          Surname
          <input name="last" autoComplete="family-name" maxLength={80} defaultValue={last?.last_name} required />
        </label>
      </div>
      <div className="contact-row">
        <label>
          Organisation
          <input name="organisation" autoComplete="organization" maxLength={160} defaultValue={last?.organisation} required />
        </label>
        <label>
          Contact number
          <input name="phone" type="tel" autoComplete="tel" minLength={6} maxLength={30} defaultValue={last?.phone} required />
        </label>
      </div>
      <div className="contact-row join-address">
        <label>
          Delivery address
          <textarea name="address" rows={3} autoComplete="street-address" maxLength={400} defaultValue={last?.address} required />
        </label>
        <label>
          Postcode
          <input name="postcode" autoComplete="postal-code" maxLength={12} defaultValue={last?.postcode} required />
        </label>
      </div>
      <label>
        Who will hand them out?
        <input name="distributor" maxLength={200} defaultValue={last?.distributor} aria-describedby="who-hint" required />
      </label>
      <p id="who-hint" className="contact-hint">For example you, the IBD nurses or the clinic reception. We write to {email}.</p>

      <div className="give">
        <h2 id="give-t">Could you help with the cost?</h2>
        <p>Everything here is free for you, so zero is fine. If you or your department have funding, covering a part keeps our shelves full for people who badly need a pack.</p>
        <label>
          <span className="sr-only">How much of the cost could you cover?</span>
          <input type="range" name="contribution" min={0} max={100} step={25} value={part} onChange={(e) => setPart(Number(e.target.value))} aria-valuetext={share(part)} />
          <small aria-hidden="true">
            <span>None</span>
            <span>Half</span>
            <span>All</span>
          </small>
        </label>
        <p className="give-say" aria-live="polite">
          {part ? <><strong>We could cover {share(part)}.</strong> Thank you. You pay nothing now: we agree the amount with you first.</> : <strong>Please send it free.</strong>}
        </p>
      </div>

      <button className="btn j-go" type="submit" disabled={busy}>
        Send request
      </button>
      <p className="news-msg" role="status">
        {MESSAGES[state]}
      </p>
      <p className="contact-hint">We contact you to confirm before we post anything. Please allow for delays: we depend on donations, and sometimes materials or funding run short. We may then send part of an order first.</p>
    </form>
  );
}
