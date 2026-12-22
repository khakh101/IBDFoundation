import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { supabase } from "./supabase";

// Links in emails that let their reader confirm or stop the newsletter without a login. They are signed,
// so nobody can make one for somebody else's address.
export type Wish = "join" | "stop";
const sign = (wish: Wish, who: string) => createHmac("sha256", process.env.NEWSLETTER_SECRET!).update(`${wish}:${who}`).digest("base64url");

/** Null until NEWSLETTER_SECRET is set. */
export function wishPath(wish: Wish, email: string, page = "/newsletter") {
  if (!process.env.NEWSLETTER_SECRET) return null;
  const who = Buffer.from(email).toString("base64url");
  return `${page}?do=${wish}&who=${who}&key=${sign(wish, who)}`;
}

/** The address a link was made for, or null. */
export function wishFrom(q: { do?: unknown; who?: unknown; key?: unknown }) {
  if (!process.env.NEWSLETTER_SECRET || (q.do !== "join" && q.do !== "stop") || typeof q.who !== "string" || typeof q.key !== "string") return null;
  const a = Buffer.from(q.key), b = Buffer.from(sign(q.do, q.who));
  return a.length === b.length && timingSafeEqual(a, b) ? { wish: q.do as Wish, email: Buffer.from(q.who, "base64url").toString() } : null;
}

export async function grant(w: { wish: Wish; email: string }) {
  const { data } = (await supabase()?.rpc("set_newsletter", { p_email: w.email, p_on: w.wish === "join", p_secret: process.env.NEWSLETTER_SECRET })) ?? { data: false };
  return data === true;
}
