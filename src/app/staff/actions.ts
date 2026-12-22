"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { email } from "@/lib/forms";
import { proClient } from "@/lib/pro";

// The database refuses each of these unless the signed-in person is on the staff list.
async function change(table: string, column: string, key: unknown, values: object) {
  const { error } = (await (await proClient())?.from(table).update(values).eq(column, key as string)) ?? { error: null };
  if (error) console.error(`${table} was not changed`, error.code);
  revalidatePath("/staff");
}

export const settle = async (f: FormData) => {
  const table = z.enum(["page_feedback", "contact_messages"]).parse(f.get("table"));
  await change(table, "id", z.uuid().parse(f.get("id")), { handled: f.get("handled") === "yes" });
};
export const kitPosted = async (f: FormData) => change("members", "email", email.parse(f.get("email")), { kit_sent_on: new Date().toISOString().slice(0, 10) });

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
