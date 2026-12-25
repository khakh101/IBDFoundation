"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { among, KINDS, people, type Account, type Signup } from "@/lib/audience";
import { email } from "@/lib/forms";
import { issueHtml, issueText } from "@/lib/issue";
import { renewal } from "@/lib/letters";
import { canMail, sendAll, SITE, write } from "@/lib/mail";
import { day, dueReminder, today, type Member } from "@/lib/members";
import { wishPath } from "@/lib/newsletter-link";
import { account, proClient } from "@/lib/pro";
import { can, PARTS } from "@/lib/staff";

/** How many emails go out in one call. */
const PORTION = 15;

// The database refuses each of these unless a founder gave the signed-in person that task.
async function change(table: string, column: string, key: unknown, values: object) {
  const { error } = (await (await proClient())?.from(table).update(values).eq(column, key as string)) ?? { error: null };
  if (error) console.error(`${table} was not changed`, error.code);
  revalidatePath("/staff");
}

export const settle = async (f: FormData) => {
  const table = z.enum(["page_feedback", "contact_messages"]).parse(f.get("table"));
  await change(table, "id", z.uuid().parse(f.get("id")), { handled: f.get("handled") === "yes" });
};
export const kitPosted = async (f: FormData) => change("members", "email", email.parse(f.get("email")), { kit_sent_on: today() });

/** Reminds the next few members whose year is ending. Each is noted first, so a second click cannot write to them twice. */
export async function remind(): Promise<{ sent: number; left: number } | null> {
  const me = await account();
  if (!me?.staff || !can(me.staff, "members") || !canMail()) return null;
  const { data } = await me.db.from("members").select("email,first_name,renews_on,reminded_on").lte("renews_on", new Date(Date.now() + 31 * 864e5).toISOString().slice(0, 10)).limit(5000);
  if (!data) return null;
  const due = (data as Member[]).filter(dueReminder);
  const mine: Member[] = [];
  for (const m of due.slice(0, PORTION)) {
    const row = me.db.from("members").update({ reminded_on: today() }).eq("email", m.email);
    // only if nobody else has noted it since
    const took = await (m.reminded_on ? row.eq("reminded_on", m.reminded_on) : row.is("reminded_on", null)).select("email");
    if (took.data?.length) mine.push(m);
  }
  const went = await sendAll(mine.map((m) => {
    const letter = renewal(m.first_name, day(m.renews_on), m.renews_on < today());
    return { to: m.email, subject: letter.subject, ...write(letter) };
  }));
  for (const [i, m] of mine.entries()) if (!went[i]) await me.db.from("members").update({ reminded_on: m.reminded_on }).eq("email", m.email);
  const sent = went.filter(Boolean).length;
  if (mine.length && !sent) return null; // the sender is down: stop, and go on later
  return { sent, left: due.length - sent };
}
/** What the reminder looks like, to the person at the desk only. */
export async function tryReminder(ended: boolean) {
  const me = await account();
  if (!me?.staff || !can(me.staff, "members") || !canMail()) return false;
  const letter = renewal(me.staff.name.split(" ")[0], day(today()), ended);
  return (await sendAll([{ to: me.email, subject: letter.subject, ...write(letter) }]))[0];
}

export const moveRequest = async (f: FormData) => change("material_requests", "id", z.uuid().parse(f.get("id")), { status: z.enum(["new", "confirmed", "sent"]).parse(f.get("status")) });

const Pro = z.object({ email, name: z.string().trim().min(1).max(120), until: z.iso.date() });
export async function savePro(f: FormData) {
  const d = Pro.safeParse(Object.fromEntries(f));
  if (!d.success) return;
  const db = await proClient();
  const row = { name: d.data.name, paid_until: d.data.until };
  const found = await db?.from("pro_members").update(row).eq("email", d.data.email).select("email");
  if (found && !found.error && !found.data.length) await db!.from("pro_members").insert({ email: d.data.email, ...row });
  revalidatePath("/staff");
}

// ── the team: founders only, the database checks ──
const Person = z.object({ email, name: z.string().trim().min(1).max(80), until: z.union([z.iso.date(), z.literal("")]) });
export async function saveStaff(f: FormData) {
  const d = Person.safeParse(Object.fromEntries(f));
  if (!d.success) return;
  const access = f.getAll("access").filter((a) => String(a) in PARTS);
  const { data, error } = (await (await proClient())?.rpc("save_staff", { p_email: d.data.email, p_name: d.data.name, p_founder: f.get("founder") === "on", p_access: access, p_expires: d.data.until || null })) ?? { data: null, error: null };
  if (error || data !== "ok") console.error("save_staff", error?.code ?? data);
  redirect("/staff?show=team");
}
export async function removeStaff(f: FormData) {
  await (await proClient())?.rpc("remove_staff", { p_email: email.parse(f.get("email")) });
  redirect("/staff?show=team");
}

// ── the newsletter ──
const Kinds = z.array(z.string().refine((k) => k in KINDS)).min(1);
export async function linkAddress(address: string, account: string | null) {
  const { data } = (await (await proClient())?.rpc("link_newsletter", { p_email: address, p_account: account })) ?? { data: false };
  revalidatePath("/staff");
  return data === true;
}
export async function saveGroup(name: string, kinds: string[]) {
  const d = z.object({ name: z.string().trim().min(1).max(60), kinds: Kinds }).safeParse({ name, kinds });
  if (!d.success) return false;
  const { error } = (await (await proClient())?.from("newsletter_groups").insert(d.data)) ?? { error: true };
  revalidatePath("/staff");
  return !error;
}
export async function dropGroup(name: string) {
  await (await proClient())?.from("newsletter_groups").delete().eq("name", name);
  revalidatePath("/staff");
}

const Text = z.object({ subject: z.string().trim().min(1).max(150), body: z.string().trim().min(1).max(20000) });
const mail = (to: string, { subject, body }: z.infer<typeof Text>) => {
  const stop = SITE + wishPath("stop", to);
  return { to, subject, text: issueText(body, stop), html: issueHtml(subject, body, stop, SITE), headers: { "List-Unsubscribe": `<${SITE}${wishPath("stop", to, "/api/newsletter/stop")}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } };
};
const ready = async () => {
  const me = await account();
  return me?.staff && can(me.staff, "newsletter") && canMail() && process.env.NEWSLETTER_SECRET ? me : null;
};

export async function tryIssue(subject: string, body: string) {
  const d = Text.safeParse({ subject, body });
  const me = await ready();
  return !!me && d.success && (await sendAll([mail(me.email, d.data)]))[0];
}

/** Keeps the issue and gives back its id. It goes out in portions through sendMore. */
export async function startIssue(subject: string, body: string, kinds: string[]) {
  const d = Text.extend({ kinds: Kinds }).safeParse({ subject, body, kinds });
  const me = await ready();
  if (!me || !d.success) return null;
  const { data } = await me.db.from("newsletter_issues").insert(d.data).select("id").single();
  return (data?.id as string | undefined) ?? null;
}

/** Sends the next portion. Each address is noted before its email leaves, so a second click cannot send it twice. */
export async function sendMore(id: string): Promise<{ sent: number; left: number } | null> {
  const me = await ready();
  if (!me) return null;
  const [issue, list, had] = await Promise.all([
    me.db.from("newsletter_issues").select("subject,body,kinds,sent,done").eq("id", id).single(),
    me.db.rpc("newsletter_people"),
    me.db.from("newsletter_deliveries").select("email").eq("issue_id", id).limit(100000),
  ]);
  if (!issue.data || !list.data || !had.data) return null;
  if (issue.data.done) return { sent: issue.data.sent, left: 0 };
  const gone = new Set(had.data.map((h) => h.email as string));
  const { signups, accounts } = list.data as { signups: Signup[]; accounts: Account[] };
  const left = among(people(signups, accounts), issue.data.kinds).flatMap((p) => (p.to && !gone.has(p.to) ? [p.to] : []));
  const mine: string[] = [];
  for (const to of left.slice(0, PORTION)) if (!(await me.db.from("newsletter_deliveries").insert({ issue_id: id, email: to })).error) mine.push(to);
  const went = await sendAll(mine.map((to) => mail(to, issue.data as { subject: string; body: string })));
  const failed = mine.filter((_, i) => !went[i]);
  if (failed.length) await me.db.from("newsletter_deliveries").delete().eq("issue_id", id).in("email", failed);
  if (mine.length && failed.length === mine.length) return null; // the sender is down: stop, and go on later
  const rest = left.length - mine.length + failed.length;
  const sent = gone.size + mine.length - failed.length;
  await me.db.from("newsletter_issues").update({ sent, done: rest === 0 }).eq("id", id);
  if (!rest) {
    await me.db.from("newsletter_deliveries").delete().eq("issue_id", id);
    revalidatePath("/staff");
  }
  return { sent, left: rest };
}
