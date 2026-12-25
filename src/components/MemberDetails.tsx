"use client";
import { useActionState } from "react";
import { saveDetails, type Saved } from "@/app/members/actions";
import { REASONS, type Member } from "@/lib/members";

const MESSAGES: Record<Saved, string> = {
  idle: "",
  saved: "Saved.",
  invalid: "Please fill in your name. We need an address and postcode to post an IBD kit.",
  error: "That was not saved. Please try again.",
};

export function MemberDetails({ member: m }: { member: Member }) {
  const [state, action, busy] = useActionState(saveDetails, "idle");
  return (
    <form className="contact" action={action}>
      <div className="contact-row">
        <label>
          Name
          <input name="first" defaultValue={m.first_name} autoComplete="given-name" maxLength={80} required />
        </label>
        <label>
          Surname
          <input name="last" defaultValue={m.last_name} autoComplete="family-name" maxLength={80} required />
        </label>
      </div>
      <div className="contact-row join-address">
        <label>
          Address
          <textarea name="address" rows={3} defaultValue={m.address} autoComplete="street-address" maxLength={400} />
        </label>
        <label>
          Postcode
          <input name="postcode" defaultValue={m.postcode} autoComplete="postal-code" maxLength={12} />
        </label>
      </div>
      <label>
        Why are you a member?
        <select name="reason" defaultValue={m.reason} aria-describedby="why-hint">
          {Object.entries(REASONS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <p id="why-hint" className="contact-hint">People with IBD get a card and a kit that help with toilets. Everybody else gets a simple member card and a kit without the key.</p>
      <label className="consent">
        <input type="checkbox" name="kit" defaultChecked={m.wants_kit} />
        <span>Send me the IBD kit</span>
      </label>
      <label className="consent">
        <input type="checkbox" name="newsletter" defaultChecked={m.newsletter} />
        <span>Send me the newsletter</span>
      </label>
      <button className="btn j-go" type="submit" disabled={busy}>
        Save
      </button>
      <p className="news-msg" role="status">
        {MESSAGES[state]}
      </p>
    </form>
  );
}
