// What doctors have approved and what they want changed. Doctors see the texts and all reviews, founders also the doctors.
import Link from "next/link";
import { InviteAgain, ProfileForm, type Reviewer } from "@/components/ReviewForms";
import { day } from "@/lib/members";
import { stateOf, STATES, type Review, type State } from "@/lib/review-state";
import { allReviews, toReview } from "@/lib/reviews";
import type { Me } from "./lists";
import { checkReviewer, settleReview } from "./review/actions";

export function ReviewCard({ r, settle }: { r: Review; /** founders only */ settle?: boolean }) {
  return (
    <li>
      <p>
        <strong>{r.verdict === "approved" ? "Approved" : r.handled ? "Changes requested, done" : "Changes requested"}</strong>: <Link href={`/staff/review/${r.page}`}>{r.title}</Link>
      </p>
      <p>
        {r.reviewer}, GMC {r.gmc}, <time dateTime={r.created_at}>{day(r.created_at)}</time>
      </p>
      {r.verdict === "approved" && !r.trusted && <p>The GMC number was not checked yet, so the page still says Draft.</p>}
      {r.comment && <blockquote>{r.comment}</blockquote>}
      {r.links.length > 0 && (
        <ul className="rv-links">
          {r.links.map((l) => (
            <li key={l}>
              <a href={l} rel="noreferrer">{l}</a>
            </li>
          ))}
        </ul>
      )}
      {r.wording_only && <p>Only about wording.</p>}
      {settle && r.verdict === "changes" && (
        <form action={settleReview}>
          <input type="hidden" name="id" value={r.id} />
          <button className="btn btn-member" name="handled" value={r.handled ? "no" : "yes"}>
            {r.handled ? "Open again" : "Mark as done"}
          </button>
        </form>
      )}
    </li>
  );
}

const ORDER: State[] = ["asked", "again", "old", "waiting", "approved"];

export async function Reviews({ me, said, profile }: { me: Me; said?: string; profile?: boolean }) {
  const founder = me.staff!.founder;
  const mine = (await me.db.rpc("my_reviewer")).data as Reviewer | null;
  // a doctor starts with their own details; a founder need not be a doctor
  if (profile || (!mine && !founder)) return <ProfileForm me={mine} name={me.staff!.name} />;

  const [items, reviews, doctors, invited] = await Promise.all([
    toReview(me.db),
    allReviews(me.db),
    founder ? me.db.from("reviewers").select("email,full_name,gmc,job,workplace,interests,photo,checked_on").order("full_name") : null,
    founder ? me.db.from("staff").select("email,name,access").contains("access", ["review"]) : null,
  ]);
  const rows = items.map((i) => ({ ...i, ...stateOf(i, reviews) }));
  const count = (s: State) => rows.filter((r) => r.state === s).length;
  const open = reviews.filter((r) => r.verdict === "changes" && !r.handled);
  const list = (doctors?.data ?? []) as Reviewer[];
  const without = (invited?.data ?? []).filter((s) => !list.some((d) => d.email === s.email));

  return (
    <>
      {(said === "approved" || said === "changes") && <p role="status" className="tool-note">{said === "approved" ? "Thank you. Your approval is noted." : "Thank you. The founders see your request here."}</p>}
      <p>
        <Link href="/staff?show=review&profile=1">{mine ? "Change your details" : "Are you a doctor yourself? Add your details to review pages"}</Link>
      </p>
      <ul className="rv-count">
        {ORDER.map((s) => (
          <li key={s} className={`rv-${s}`}>
            <strong>{count(s)}</strong> {STATES[s]}
          </li>
        ))}
      </ul>

      <h2>Changes requested</h2>
      {!open.length && <p>Nothing here.</p>}
      <ul className="desk">
        {open.map((r) => (
          <ReviewCard key={r.id} r={r} settle={founder} />
        ))}
      </ul>

      {founder && (
        <>
          <h2>The doctors</h2>
          {!list.length && !without.length && (
            <p>
              Nobody yet. <Link href="/staff?show=team">Invite a doctor under Team</Link>.
            </p>
          )}
          <ul className="desk rv-doctors">
            {list.map((d) => (
              <li key={d.email}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.photo} width={96} height={96} alt={`Photo of ${d.full_name}`} />
                <div>
                  <p>
                    <strong>{d.full_name}</strong>, GMC {d.gmc}
                  </p>
                  <p>
                    {d.job}, {d.workplace}. <a href={`mailto:${d.email}`}>{d.email}</a>
                  </p>
                  <p>Conflicts of interest: {d.interests}</p>
                  {d.checked_on ? (
                    <p>Number checked on {day(d.checked_on)}.</p>
                  ) : (
                    <form action={checkReviewer}>
                      <p>
                        <strong>Number not checked yet.</strong> Look it up on the <a href="https://www.gmc-uk.org/registers">GMC register</a>: is the name the same, and is the doctor registered with a licence to practise?
                      </p>
                      <input type="hidden" name="email" value={d.email} />
                      <input type="hidden" name="gmc" value={d.gmc} />
                      <button className="btn btn-member">I have checked it</button>
                    </form>
                  )}
                </div>
              </li>
            ))}
            {without.map((s) => (
              <li key={s.email}>
                <div>
                  <p>
                    <strong>{s.name || s.email}</strong> {s.email}. Invited, no details yet.
                  </p>
                  <InviteAgain name={s.name || "colleague"} email={s.email} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Every text</h2>
      {[...new Set(rows.map((r) => r.group))].map((g) => (
        <section key={g}>
          <h3>{g}</h3>
          <div className="diary-scroll" tabIndex={0} role="region" aria-label={g}>
            <table className="rv-table">
              <thead>
                <tr>
                  <th scope="col">Text</th>
                  <th scope="col">Where it stands</th>
                  <th scope="col">Who and when</th>
                </tr>
              </thead>
              <tbody>
                {rows.filter((r) => r.group === g).map((r) => (
                  <tr key={r.key}>
                    <td>
                      <Link href={`/staff/review/${r.key}`}>{r.title}</Link>
                    </td>
                    <td>
                      <span className={`rv-state rv-${r.state}`}>{STATES[r.state]}</span>
                    </td>
                    <td>{r.by ? `${r.by.reviewer}, GMC ${r.by.gmc}, ${day(r.by.created_at)}` : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <details>
        <summary>Everything that was said ({reviews.length})</summary>
        <ul className="desk">
          {reviews.slice(0, 300).map((r) => (
            <ReviewCard key={r.id} r={r} settle={founder} />
          ))}
        </ul>
      </details>
    </>
  );
}
