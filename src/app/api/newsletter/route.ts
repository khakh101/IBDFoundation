import { z } from "zod";
import { supabase } from "@/lib/supabase";

const Body = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  consent: z.literal(true),
  website: z.string().optional(), // bot trap: people never see this field
});

const CONSENT_VERSION = "newsletter-2026-12";
const UNIQUE_VIOLATION = "23505";

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
  if (parsed.data.website) return Response.json({ ok: true });

  const db = supabase();
  if (!db) return Response.json({ error: "not_configured" }, { status: 503 });

  const { error } = await db.from("newsletter_signups").insert({ email: parsed.data.email, consent_version: CONSENT_VERSION });
  // An address already on the list gets the same answer, so the form never reveals who signed up.
  if (error && error.code !== UNIQUE_VIOLATION) {
    console.error("newsletter signup failed", error.code);
    return Response.json({ error: "server" }, { status: 500 });
  }
  return Response.json({ ok: true });
}
