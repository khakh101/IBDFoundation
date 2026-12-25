import Link from "next/link";
import { InviteForm } from "@/components/ReviewForms";
import { day, today } from "@/lib/members";
import { PARTS, type StaffMember } from "@/lib/staff";
import { removeStaff, saveStaff } from "./actions";
import type { Me } from "./lists";

type Row = StaffMember & { email: string };

export async function Team({ me, edit }: { me: Me; edit?: string }) {
  const { data } = await me.db.from("staff").select("email,name,founder,access,expires_on").order("founder", { ascending: false }).order("name");
  const list = (data ?? []) as Row[];
  const one = list.find((s) => s.email === edit);
  return (
    <>
      {!one && <InviteForm />}
      <form className="contact team-form" action={saveStaff} key={one?.email ?? "new"}>
        <h2>{one ? `Change ${one.name || one.email}` : "Add somebody"}</h2>
        <div className="contact-row">
          <label>
            Name
            <input name="name" maxLength={80} defaultValue={one?.name} required />
          </label>
          <label>
            Email address
            <input name="email" type="email" maxLength={254} defaultValue={one?.email} readOnly={!!one} required />
          </label>
        </div>
        <label className="consent">
          <input type="checkbox" name="founder" defaultChecked={one?.founder} />
          <span>
            <strong>Founder.</strong> May do everything, can change the team, and never expires
          </span>
        </label>
        <fieldset className="team-may">
          <legend>What may a moderator do?</legend>
          {Object.entries(PARTS).map(([id, p]) => (
            <label key={id} className="consent">
              <input type="checkbox" name="access" value={id} defaultChecked={one?.access.includes(id)} />
              <span>{p.may}</span>
            </label>
          ))}
        </fieldset>
        <label>
          Access ends on (leave empty for no end)
          <input name="until" type="date" defaultValue={one?.expires_on ?? ""} />
        </label>
        <div className="home-actions">
          <button className="btn j-go" type="submit">
            Save
          </button>
          {one && (
            <Link className="btn btn-member" href="/staff?show=team">
              Cancel
            </Link>
          )}
        </div>
        <p className="contact-hint">New people choose a password at {"\u201c"}First time here{"\u201d"} on the log-in page. Give each person only what they need: member details are sensitive.</p>
      </form>

      <h2>The team</h2>
      <ul className="desk">
        {list.map((s) => (
          <li key={s.email}>
            <p>
              <strong>{s.name || s.email}</strong> {s.name && s.email}
            </p>
            <p>
              {s.founder ? "Founder. Everything, without an end." : `${s.access.map((a) => PARTS[a as keyof typeof PARTS].tab).join(", ") || "Nothing yet"}. ${!s.expires_on ? "No end date." : s.expires_on < today() ? `Ended on ${day(s.expires_on)}.` : `Until ${day(s.expires_on)}.`}`}
            </p>
            <div className="home-actions">
              <Link className="btn btn-member" href={`/staff?show=team&edit=${encodeURIComponent(s.email)}`}>
                Change
              </Link>
              {s.email !== me.email && (
                <details className="sure">
                  <summary>Remove</summary>
                  <form action={removeStaff}>
                    <input type="hidden" name="email" value={s.email} />
                    <button className="btn btn-member">Yes, remove from the team</button>
                  </form>
                </details>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
