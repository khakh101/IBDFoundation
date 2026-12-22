import { people, type Account, type Signup } from "@/lib/audience";
import { can } from "@/lib/staff";
import type { Me } from "./lists";

type Month = { month: string; joined: number; left: number; renewed: number };
type Figures = {
  members: { now: number; ended: number; new30: number; ending30: number; kits: number; kitsSent: number };
  reasons: Record<string, number>;
  pros: { now: number; ended: number; ending30: number };
  months: Month[];
  chat: { waiting: number; open: number };
  feedback: { useful: number; all: number };
  messages: number;
  materials: { waiting: number; packs: number };
};
const WHY: Record<string, string> = { ibd: "Has IBD", waiting: "Waiting for a diagnosis", carer: "Carer", family: "Family or friend", supporter: "Supporter", unsaid: "Not said" };
const name = (m: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(new Date(`${m}-01`));

export async function Numbers({ me }: { me: Me }) {
  const [figures, news] = await Promise.all([me.db.rpc("staff_numbers"), can(me.staff!, "newsletter") ? me.db.rpc("newsletter_people") : null]);
  const n = figures.data as Figures | null;
  if (!n) return <p>The numbers are not available right now.</p>;
  const list = news?.data as { signups: Signup[]; accounts: Account[] } | null | undefined;
  const readers = list && people(list.signups, list.accounts).filter((p) => p.to).length;
  return (
    <>
      <dl className="tiles">
        <Tile name="Current members" value={n.members.now} more={`${n.members.new30} new in 30 days`} />
        <Tile name="Professional members" value={n.pros.now} more={`${n.pros.ending30} ending within 30 days`} />
        {typeof readers === "number" && <Tile name="Newsletter readers" value={readers} more="Confirmed, each person once" />}
        <Tile name="Chats waiting" value={n.chat.waiting} more={`${n.chat.open} open`} />
        <Tile name="Messages waiting" value={n.messages} />
        <Tile name="Kits to post" value={n.members.kits} more={`${n.members.kitsSent} posted so far`} />
        <Tile name="Material requests" value={n.materials.waiting} more={`Waiting. ${n.materials.packs} packs posted so far`} />
        <Tile name="Found a page useful" value={n.feedback.all ? `${Math.round((n.feedback.useful / n.feedback.all) * 100)}%` : "–"} more={`${n.feedback.all} answers`} />
      </dl>
      <div className="charts">
        <Months list={n.months} />
        <Reasons count={n.reasons} />
      </div>
      <p className="hint">
        Members whose year has ended without renewal: {n.members.ended}. Professionals: {n.pros.ended}. Ending within 30 days: {n.members.ending30} members.
      </p>
    </>
  );
}

const Tile = ({ name, value, more }: { name: string; value: string | number; more?: string }) => (
  <div>
    <dt>{name}</dt>
    <dd>
      {value}
      {more && <small>{more}</small>}
    </dd>
  </div>
);

function Months({ list }: { list: Month[] }) {
  const most = Math.max(4, ...list.flatMap((m) => [m.joined, m.left]));
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((s) => most / s <= 4) ?? 5000;
  const top = Math.ceil(most / step) * step;
  return (
    <figure className="chart" aria-labelledby="months-t">
      <figcaption id="months-t">Members joining and leaving, by month</figcaption>
      <p className="legend">
        <span data-c="a">Joined</span> <span data-c="b">Left</span>
      </p>
      <div className="bars">
        <div className="bars-grid" aria-hidden="true">
          {Array.from({ length: top / step + 1 }, (_, i) => (
            <span key={i} style={{ bottom: `${((i * step) / top) * 100}%` }}>
              {i * step}
            </span>
          ))}
        </div>
        <ul>
          {list.map((m) => (
            <li key={m.month} tabIndex={0} aria-label={`${name(m.month, { month: "long", year: "numeric" })}: ${m.joined} joined, ${m.left} left, ${m.renewed} renewed`}>
              <i data-c="a" style={{ height: `${(m.joined / top) * 100}%` }} />
              <i data-c="b" style={{ height: `${(m.left / top) * 100}%` }} />
              <span className="tip" aria-hidden="true">
                <b>{name(m.month, { month: "long", year: "numeric" })}</b>
                {m.joined} joined
                <br />
                {m.left} left
                <br />
                {m.renewed} renewed
              </span>
              <em aria-hidden="true">{name(m.month, { month: "narrow" })}</em>
            </li>
          ))}
        </ul>
      </div>
      <details>
        <summary>As a table</summary>
        <table>
          <thead>
            <tr>
              {["Month", "Joined", "Left", "Renewed"].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.month}>
                <th scope="row">{name(m.month, { month: "short", year: "numeric" })}</th>
                <td>{m.joined}</td>
                <td>{m.left}</td>
                <td>{m.renewed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

function Reasons({ count }: { count: Record<string, number> }) {
  const all = Object.values(count).reduce((a, b) => a + b, 0);
  const most = Math.max(1, ...Object.values(count));
  return (
    <figure className="chart" aria-labelledby="why-t">
      <figcaption id="why-t">Why current members joined</figcaption>
      <dl className="rows">
        {Object.entries(WHY).map(([id, label]) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>
              <i style={{ width: `${((count[id] ?? 0) / most) * 100}%` }} />
              {count[id] ?? 0}
              {all > 0 && <small>{Math.round(((count[id] ?? 0) / all) * 100)}%</small>}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
