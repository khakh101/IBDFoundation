import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** The database as the signed-in professional sees it, or null until the project's keys are set. */
export async function proClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) jar.set(name, value, options);
        } catch {
          /* a page cannot set cookies while it renders; proxy.ts has already renewed them */
        }
      },
    },
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" },
  });
}

/** Who is signed in, and whether their yearly membership is paid. The database checks this again. */
export async function membership() {
  const db = await proClient();
  const user = db ? (await db.auth.getUser()).data.user : null;
  if (!db || !user) return { db, email: null, until: null, active: false };
  const { data } = await db.rpc("pro_paid_until");
  const until = (data as string | null) ?? null;
  return { db, email: user.email ?? "", until, active: !!until && until >= new Date().toISOString().slice(0, 10) };
}
