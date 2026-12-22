"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { materials } from "@/lib/letters";
import { sendMail } from "@/lib/mail";
import { MOST } from "@/lib/materials";
import { membership } from "@/lib/pro";

export type Asked = "idle" | "ok" | "mailed" | "empty" | "invalid" | "limited" | "closed" | "error";

const text = (max: number) => z.string().trim().min(1).max(max);
const amount = z.coerce.number().int().min(0).max(MOST);
const Body = z.object({
  first: text(80), last: text(80), organisation: text(160), phone: z.string().trim().regex(/^[+()\d][\d\s()+.-]{5,24}( ?(x|ext\.?) ?\d+)?$/i).max(30), address: text(400), postcode: text(12), distributor: text(200),
  packs: amount, lanyards: amount, pins: amount, booklets: amount, contribution: z.coerce.number().multipleOf(25).min(0).max(100),
});

/** The database checks again that the membership is paid. */
export async function askMaterials(_: Asked, form: FormData): Promise<Asked> {
  const parsed = Body.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "invalid";
  const d = parsed.data;
  if (!(d.packs + d.lanyards + d.pins + d.booklets)) return "empty";
  const { db, email } = await membership();
  if (!db || !email) return "closed";
  const { data, error } = await db.rpc("request_materials", {
    p_first: d.first, p_last: d.last, p_organisation: d.organisation, p_phone: d.phone, p_address: d.address, p_postcode: d.postcode, p_distributor: d.distributor,
    p_packs: d.packs, p_lanyards: d.lanyards, p_pins: d.pins, p_booklets: d.booklets, p_contribution: d.contribution,
  });
  if (error) {
    console.error("request_materials failed", error.code);
    return "error";
  }
  if (data !== "ok") return data as Asked;
  const mailed = await sendMail(email, materials(d, d.contribution));
  revalidatePath("/professionals/materials");
  return mailed ? "mailed" : "ok";
}
