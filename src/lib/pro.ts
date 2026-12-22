import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Member } from "./members";
import type { StaffMember } from "./staff";

/** Tells the menu to say "My account". It opens nothing: the real sign-in is in cookies scripts cannot read. */
export const SIGNED_IN = ["ibd-in", "1", { sameSite: "lax", path: "/", maxAge: 30 * 86400 }] as const;

/** The database as the signed-in person sees it, or null until the project's keys are set. */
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

/** Everything a signed-in person may open. The database decides; this only asks it. */
export const account = cache(async () => {
  const db = await proClient();
  const user = db ? (await db.auth.getUser()).data.user : null;
  if (!db || !user) return null;
  const [member, until, staff] = await Promise.all([db.rpc("my_membership"), db.rpc("pro_paid_until"), db.rpc("my_staff")]);
  return {
    db,
    email: user.email ?? "",
    member: (member.data as Member | null) ?? null,
    until: (until.data as string | null) ?? null,
    staff: (staff.data as StaffMember | null) ?? null,
  };
});

/** For the pages only members have. Everybody else is led to where they belong. */
export async function memberOnly() {
  const me = await account();
  if (!me?.member) redirect("/members");
  return { ...me, member: me.member };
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
