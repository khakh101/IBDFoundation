import "server-only";
import type { proClient } from "./pro";
import { chatAnswer, chatWaiting } from "./letters";
import { canMail, sendAll, sendMail, write } from "./mail";

// Emails around the chat. They never say what was written, or by whom. The database decides whether one
// is due and gives an address only to this website, which proves itself with a secret.
type Db = NonNullable<Awaited<ReturnType<typeof proClient>>>;
const secret = () => (canMail() ? process.env.NEWSLETTER_SECRET : undefined);

/** Emails the team that a member is waiting. True when they have been told. */
export async function callTeam(db: Db) {
  const p_secret = secret();
  if (!p_secret) return false;
  const { data, error } = await db.rpc("chat_call_team", { p_secret });
  if (error) console.error("chat_call_team failed", error.code);
  const call = data as { told: boolean; to: string[] } | null;
  if (!call?.to.length) return !!call?.told;
  // one email each, so that nobody sees the others' addresses
  const went = (await sendAll(call.to.map((to) => ({ to, subject: chatWaiting.subject, ...write(chatWaiting) })))).some(Boolean);
  if (!went) await db.rpc("chat_call_failed", { p_secret });
  return went;
}

/** Emails a member who has left that there is an answer. */
export async function callMember(db: Db, p_id: string) {
  const p_secret = secret();
  if (!p_secret) return;
  const { data } = await db.rpc("chat_call_member", { p_id, p_secret });
  if (typeof data === "string") await sendMail(data, chatAnswer);
}
