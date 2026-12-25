"use client";
import { useActionState, useState } from "react";
import { inviteReviewer, saveProfile, sendReview, type Invited, type Profile, type Verdict } from "@/app/staff/review/actions";

const INVITED: Record<Invited, string> = {
  idle: "", sent: "The invitation is on its way.", unsent: "They are on the team now, but the email did not go out. Please try again.",
  invalid: "Please enter a name and an email address.", error: "That did not work. Only founders can invite doctors.",
};
export function InviteForm() {
  const [state, action, busy] = useActionState(inviteReviewer, "idle");
  return (
    <form className="contact team-form" action={action}>
      <h2>Invite a doctor to review pages</h2>
      <p>They get an email with a link, choose a password, and fill in their full name, photo and GMC number. Then they can approve pages or ask for changes. They see nothing else on this desk.</p>
      <div className="contact-row">
        <label>
          Name
          <input name="name" maxLength={80} required />
        </label>
        <label>
          Email address
          <input name="email" type="email" maxLength={254} required />
        </label>
      </div>
      <button className="btn j-go" disabled={busy}>
        Send the invitation
      </button>
      <p role="status">{INVITED[state]}</p>
    </form>
  );
}

export function InviteAgain({ name, email }: { name: string; email: string }) {
  const [state, action, busy] = useActionState(inviteReviewer, "idle");
  return (
    <form action={action}>
      <input type="hidden" name="name" value={name} />
      <input type="hidden" name="email" value={email} />
      <button className="btn btn-member" disabled={busy}>
        Send the invitation again
      </button>
      <span role="status"> {INVITED[state]}</span>
    </form>
  );
}

/** Cut to a square and made small here, which also takes out where and when the photo was made. */
async function small(file: File) {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 480;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, 480, 480);
  pen.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, 480, 480);
  return canvas.toDataURL("image/jpeg", 0.85);
}

const PROFILE: Record<Profile, string> = {
  idle: "", saved: "", invalid: "Please fill in every field. A GMC number has 7 digits.", photo: "Please add a photo.", error: "That was not saved. Please try again.",
};
export type Reviewer = { email: string; full_name: string; gmc: string; job: string; workplace: string; interests: string; photo: string; checked_on: string | null };

export function ProfileForm({ me, name }: { me: Reviewer | null; name: string }) {
  const [state, action, busy] = useActionState(saveProfile, "idle");
  const [photo, setPhoto] = useState("");
  const [bad, setBad] = useState(false);
  // kept here, because the form empties itself after it was sent
  const [v, setV] = useState({ name: me?.full_name ?? name, gmc: me?.gmc ?? "", job: me?.job ?? "", workplace: me?.workplace ?? "", interests: me?.interests ?? "" });
  const field = (k: keyof typeof v) => ({ name: k, value: v[k], onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }), required: true });
  const shown = photo || me?.photo;
  return (
    <form className="contact team-form" action={action}>
      <h2>{me ? "Your details" : "Before you start: about you"}</h2>
      <p>A founder looks up your number on the GMC register. Your name and number are noted with every review.</p>
      <label>
        Full name, as on the GMC register
        <input {...field("name")} autoComplete="name" minLength={3} maxLength={120} />
      </label>
      <label>
        GMC number
        <input {...field("gmc")} inputMode="numeric" pattern="[0-9]{7}" minLength={7} maxLength={7} title="7 digits" aria-describedby="gmc-hint" />
      </label>
      <p id="gmc-hint" className="contact-hint">Your 7-digit GMC reference number.</p>
      <div className="contact-row">
        <label>
          Role and specialty
          <input {...field("job")} maxLength={120} placeholder="For example consultant gastroenterologist" />
        </label>
        <label>
          Where you work
          <input {...field("workplace")} maxLength={160} />
        </label>
      </div>
      <label>
        Conflicts of interest
        <textarea {...field("interests")} rows={3} maxLength={1000} aria-describedby="int-hint" />
      </label>
      <p id="int-hint" className="contact-hint">For example payments, shares or research funding from a company. Write {"\u201c"}none{"\u201d"} if there are none.</p>
      <div className="rv-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown && <img src={shown} width={96} height={96} alt="Your photo" />}
        <label>
          Your photo
          <input
            type="file" accept="image/*" required={!shown}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              setBad(false);
              if (file) setPhoto(await small(file).catch(() => (setBad(true), "")));
            }}
          />
        </label>
      </div>
      {bad && <p role="alert">That file could not be read. Please use a JPG or PNG picture.</p>}
      <input type="hidden" name="photo" value={photo} />
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>I agree that IBD Foundation keeps these details, checks my number on the GMC register, records my name and number with my reviews, and may name me on pages that I approve.</span>
      </label>
      <button className="btn j-go" disabled={busy}>
        Save
      </button>
      <p role="status">{PROFILE[state]}</p>
    </form>
  );
}

const VERDICT: Record<Verdict, string> = {
  idle: "", comment: "Please write what should change.", links: "Please add at least one full web address or DOI, one on each line, or tick that it is only about wording.",
  read: "Please confirm that you have read all of it.", moved: "The text has changed while you were reading. Please open this page again and read the new version.", error: "That was not saved. Please try again.",
};
export function VerdictForm({ page, version }: { page: string; version: string }) {
  const [state, action, busy] = useActionState(sendReview, "idle");
  const [verdict, setVerdict] = useState("");
  const [comment, setComment] = useState("");
  const [links, setLinks] = useState("");
  const [wording, setWording] = useState(false);
  return (
    <form className="contact team-form rv-form" action={action} id="verdict">
      <h2>Your review</h2>
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="version" value={version} />
      <fieldset className="rv-pick">
        <legend>What do you think?</legend>
        <label>
          <input type="radio" name="verdict" value="approved" checked={verdict === "approved"} onChange={() => setVerdict("approved")} required />
          <span>
            <strong>Approve</strong> It is correct and safe as it is
          </span>
        </label>
        <label>
          <input type="radio" name="verdict" value="changes" checked={verdict === "changes"} onChange={() => setVerdict("changes")} required />
          <span>
            <strong>Request changes</strong> Something is wrong, missing or out of date
          </span>
        </label>
      </fieldset>
      {verdict === "approved" && (
        <label className="consent">
          <input type="checkbox" name="read" required />
          <span>I have read all of it and checked it against current evidence. My name and GMC number are noted with this approval.</span>
        </label>
      )}
      {verdict === "changes" && (
        <>
          <label>
            What should change?
            <textarea name="comment" rows={8} maxLength={6000} required value={comment} onChange={(e) => setComment(e.target.value)} aria-describedby="rv-c" />
          </label>
          <p id="rv-c" className="contact-hint">Quote the sentence, then write what it should say.</p>
          <label>
            Links to the journals or papers
            <textarea name="links" rows={4} maxLength={6000} required={!wording} value={links} onChange={(e) => setLinks(e.target.value)} aria-describedby="rv-l" />
          </label>
          <p id="rv-l" className="contact-hint">One on each line: a web address or a DOI, such as 10.1000/xyz123.</p>
          <label className="consent">
            <input type="checkbox" name="wording" checked={wording} onChange={(e) => setWording(e.target.checked)} />
            <span>This is only about wording, so no paper is needed</span>
          </label>
        </>
      )}
      <button className="btn j-go" disabled={busy || !verdict}>
        {verdict === "changes" ? "Send my request" : "Approve"}
      </button>
      <p role="status">{VERDICT[state]}</p>
    </form>
  );
}
