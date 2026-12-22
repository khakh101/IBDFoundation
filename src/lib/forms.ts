import "server-only";
import { createHmac } from "node:crypto";
import { z } from "zod";
import { supabase } from "./supabase";

export const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
/** website is a bot trap: people never see that field */
export const common = { email, consent: z.literal(true), website: z.string().nullish() };

/** Tells visitors apart for the rate limit without keeping their address: the hash changes daily. */
function client(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHmac("sha256", `${process.env.SUPABASE_PUBLISHABLE_KEY}${new Date().toISOString().slice(0, 10)}`).update(ip).digest("hex");
}

/** Checks a posted form and hands it to one of the database functions that accept them. `reply` writes to the sender afterwards and says whether it could. */
export async function handleForm<T extends { website?: string | null }>(req: Request, schema: z.ZodType<T>, fn: string, args: (data: T) => Record<string, string | number | boolean | null>, reply?: (data: T) => Promise<boolean>) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
  if (parsed.data.website) return Response.json({ ok: true });
  const db = supabase();
  if (!db) return Response.json({ error: "not_configured" }, { status: 503 });
  const { data, error } = await db.rpc(fn, { ...args(parsed.data), p_client: client(req) });
  if (error) {
    console.error(`${fn} failed`, error.code);
    return Response.json({ error: "server" }, { status: 500 });
  }
  if (data === "limited") return Response.json({ error: "limited" }, { status: 429 });
  return Response.json({ ok: true, mailed: (await reply?.(parsed.data)) ?? false });
}
