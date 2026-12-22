"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { REASONS } from "@/lib/members";
import { proClient, SIGNED_IN } from "@/lib/pro";

export type Saved = "idle" | "saved" | "invalid" | "error";

// Every function below acts on the row of whoever is signed in; the database works out who that is.
const Details = z
  .object({ first: z.string().trim().min(1).max(80), last: z.string().trim().min(1).max(80), address: z.string().trim().max(400), postcode: z.string().trim().max(12), reason: z.string().refine((r) => r in REASONS), kit: z.boolean(), newsletter: z.boolean() })
  .refine((d) => !d.kit || (d.address && d.postcode));

export async function saveDetails(_: Saved, f: FormData): Promise<Saved> {
  const d = Details.safeParse({ ...Object.fromEntries(f), kit: f.get("kit") === "on", newsletter: f.get("newsletter") === "on" });
  if (!d.success) return "invalid";
  const db = await proClient();
  const { data, error } = (await db?.rpc("update_membership", {
    p_first: d.data.first, p_last: d.data.last, p_address: d.data.address, p_postcode: d.data.postcode, p_kit: d.data.kit, p_newsletter: d.data.newsletter, p_reason: d.data.reason,
  })) ?? { data: null, error: true };
  if (error || !data) return "error";
  revalidatePath("/members", "layout");
  return "saved";
}

export async function renew() {
  await (await proClient())?.rpc("renew_membership");
  revalidatePath("/members");
}

export async function leave(f: FormData) {
  if (f.get("sure") !== "on") return;
  const db = await proClient();
  await db?.rpc("leave_membership");
  await db?.auth.signOut();
  (await cookies()).delete(SIGNED_IN[0]);
  redirect("/");
}
