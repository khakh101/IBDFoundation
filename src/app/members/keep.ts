"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Item, Kept } from "@/lib/keep";
import { proClient } from "@/lib/pro";

const Items = z.array(z.object({ kind: z.enum(["day", "weight", "body", "medicines", "questions"]), key: z.string().max(10), data: z.unknown() })).max(1500);

/** What the signed-in member keeps in the account. */
export async function mySaves(): Promise<Kept> {
  const { data } = (await (await proClient())?.rpc("my_saves")) ?? { data: null };
  return (data as Kept | null) ?? { on: false, rows: {} };
}

/** Data null takes an item away. False when it was not saved. */
export async function saveMine(list: Item[]): Promise<boolean> {
  const d = Items.safeParse(list);
  if (!d.success) return false;
  const { data, error } = (await (await proClient())?.rpc("save_mine", { p_items: d.data.map((i) => ({ ...i, data: i.data ?? null })) })) ?? { data: null, error: null };
  if (error) console.error("save_mine failed", error.code);
  revalidatePath("/members", "layout");
  return data === "ok";
}

/** Agreeing to keep health notes in the account, or deleting all of them from it. */
export async function keepMine(on: boolean): Promise<boolean> {
  const { data } = (await (await proClient())?.rpc("keep_mine", { p_on: on })) ?? { data: null };
  revalidatePath("/members", "layout");
  return data === true;
}
