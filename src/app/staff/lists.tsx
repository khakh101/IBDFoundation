// The lists of the team desk. The database shows each person only what they were given, so a mistake here
// cannot reveal more.
import Link from "next/link";
import { MATERIALS, share, type MaterialRequest } from "@/lib/materials";
import { canMail } from "@/lib/mail";
import { day, daysUntil, dueReminder, hasIbd, kitFor, type Member } from "@/lib/members";
import { Remind } from "@/components/Remind";
import type { account } from "@/lib/pro";
import { kitPosted, moveRequest, savePro, settle } from "./actions";

type Item = { id: string; handled: boolean; created_at: string };
type Said = Item & { page: string; useful: boolean; length: number | null; clarity: number | null; answered: number | null; comment: string };
type Message = Item & { topic: string; name: string; email: string; message: string };
type Pro = { email: string; name: string; paid_until: string };

const LENGTH = ["", "far too short", "a little short", "just right", "a little long", "far too long"];

export type Me = NonNullable<Awaited<ReturnType<typeof account>>>;
export const Nothing = () => <p>Nothing here.</p>;

function Settle({ table, item }: { table: string; item: Item }) {
  return (
    <form action={settle}>
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={item.id} />
      <button className="btn btn-member" name="handled" value={item.handled ? "no" : "yes"}>
        {item.handled ? "Open again" : "Mark as done"}
      </button>
    </form>
  );
}

export async function FeedbackList({ me, done }: { me: Me; done: boolean }) {
  const { data } = await me.db.from("page_feedback").select("*").eq("handled", done).order("created_at", { ascending: false }).limit(200);
  const list = (data ?? []) as Said[];
  if (!list.length) return <Nothing />;
  return (
    <ul className="desk">
      {list.map((f) => (
        <li key={f.id}>
          <p>
            <strong>{f.useful ? "Useful" : "Not useful"}</strong> <Link href={f.page}>{f.page}</Link> <time dateTime={f.created_at}>{day(f.created_at)}</time>
          </p>
          <p>
            Length: {LENGTH[f.length ?? 0] || "no answer"}. Easy to understand: {f.clarity ?? "–"} of 5. Answered the question: {f.answered ?? "–"} of 5.
          </p>
          {f.comment && <blockquote>{f.comment}</blockquote>}
          <Settle table="page_feedback" item={f} />
        </li>
      ))}
    </ul>
  );
}

export async function MessageList({ me, done }: { me: Me; done: boolean }) {
  const { data } = await me.db.from("contact_messages").select("*").eq("handled", done).order("created_at", { ascending: false }).limit(200);
  const list = (data ?? []) as Message[];
  if (!list.length) return <Nothing />;
  return (
    <ul className="desk">
      {list.map((m) => (
        <li key={m.id}>
          <p>
            <strong>{m.topic}</strong> {m.name}, <a href={`mailto:${m.email}`}>{m.email}</a> <time dateTime={m.created_at}>{day(m.created_at)}</time>
          </p>
          <blockquote>{m.message}</blockquote>
          <Settle table="contact_messages" item={m} />
        </li>
      ))}
    </ul>
  );
}

export async function MemberList({ me }: { me: Me }) {
  const { data } = await me.db.from("members").select("email,first_name,last_name,reason,address,postcode,wants_kit,kit_sent_on,reminded_on,renews_on,joined_on").order("joined_on").limit(1000);
  const list = (data ?? []) as Member[];
  const kits = list.filter((m) => m.wants_kit && !m.kit_sent_on);
  const ending = list.filter((m) => daysUntil(m.renews_on) <= 30).sort((a, b) => a.renews_on.localeCompare(b.renews_on));
  return (
    <>
      <p>{list.length} {list.length === 1 ? "member" : "members"} in total.</p>
      <h2>Kits to post</h2>
      {!kits.length && <Nothing />}
      <ul className="desk">
        {kits.map((m) => (
          <li key={m.email}>
            <address>
              {m.first_name} {m.last_name}
              <br />
              {m.address}
              <br />
              {m.postcode}
            </address>
            <p>
              <strong>{hasIbd(m.reason) ? "Kit for people with IBD" : "Kit for supporters"}:</strong> {kitFor(m.reason)}.{!hasIbd(m.reason) && " No key and no toilet card: this member has not told us that they have IBD."}
            </p>
            <form action={kitPosted}>
              <input type="hidden" name="email" value={m.email} />
              <button className="btn btn-member">Posted today</button>
            </form>
          </li>
        ))}
      </ul>
      <h2>Memberships ending within 30 days, or ended</h2>
      <Remind due={list.filter(dueReminder).length} ready={canMail()} />
      {!ending.length && <Nothing />}
      <ul className="desk">
        {ending.map((m) => (
          <li key={m.email}>
            <p>
              <strong>{day(m.renews_on)}</strong> {m.first_name} {m.last_name}, <a href={`mailto:${m.email}`}>{m.email}</a>
              {m.reminded_on && `. Reminded on ${day(m.reminded_on)}.`}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

export async function ProList({ me }: { me: Me }) {
  const { data } = await me.db.from("pro_members").select("email,name,paid_until").order("paid_until");
  return (
    <>
      <form className="contact" action={savePro}>
        <h2>Add or renew</h2>
        <p>Once the £25 has arrived, set the date it covers. The library opens straight away.</p>
        <div className="contact-row">
          <label>
            Name
            <input name="name" maxLength={120} required />
          </label>
          <label>
            Email address
            <input name="email" type="email" maxLength={254} required />
          </label>
          <label>
            Paid until
            <input name="until" type="date" required />
          </label>
        </div>
        <button className="btn j-go" type="submit">
          Save
        </button>
      </form>
      <ul className="desk">
        {((data ?? []) as Pro[]).map((p) => (
          <li key={p.email}>
            <p>
              <strong>{day(p.paid_until)}</strong> {p.name}, {p.email}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

const NEXT = { new: ["confirmed", "Confirmed with them"], confirmed: ["sent", "Posted"], sent: ["confirmed", "Not posted after all"] } as const;

export async function RequestList({ me }: { me: Me }) {
  const { data } = await me.db.from("material_requests").select("*").order("created_at", { ascending: false }).limit(300);
  const list = (data ?? []) as MaterialRequest[];
  return (["new", "confirmed", "sent"] as const).map((status) => {
    const rows = list.filter((r) => r.status === status);
    return (
      <section key={status}>
        <h2>{{ new: "To confirm with the professional", confirmed: "To post", sent: "Posted" }[status]}</h2>
        {!rows.length && <Nothing />}
        <ul className="desk">
          {rows.map((r) => (
            <li key={r.id}>
              <p>
                <strong>{MATERIALS.filter((m) => r[m.id]).map((m) => `${r[m.id]} ${m.name.toLowerCase()}`).join(", ")}</strong> <time dateTime={r.created_at}>{day(r.created_at)}</time>
              </p>
              <p>
                <a href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}>{r.phone}</a>, <a href={`mailto:${r.email}`}>{r.email}</a>
              </p>
              <address>
                {r.first_name} {r.last_name}
                <br />
                {r.organisation}
                <br />
                {r.address}
                <br />
                {r.postcode}
              </address>
              <p>Handed out by: {r.distributor}</p>
              <p>Help with the cost: {share(r.contribution)}</p>
              <form action={moveRequest}>
                <input type="hidden" name="id" value={r.id} />
                <button className="btn btn-member" name="status" value={NEXT[status][0]}>
                  {NEXT[status][1]}
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    );
  });
}
