import "server-only";
import { unstable_cache } from "next/cache";
import type { Item } from "./review-state";
import { supabase } from "./supabase";

/** Expired whenever a review, a request or a doctor's number is settled on the desk. */
export const APPROVALS = "approvals";

const load = unstable_cache(
  async () => {
    const { data, error } = await supabase()!.rpc("approved_texts").abortSignal(AbortSignal.timeout(6000));
    if (error) throw new Error(`approved_texts ${error.code}`); // thrown, so that a failure is never kept
    return (data as { page: string; version: string }[]).map((r) => `${r.page} ${r.version}`);
  },
  ["approved-texts"],
  { tags: [APPROVALS], revalidate: 3600 },
);

/** Which of these texts a doctor with a checked number has approved as they stand now. Without an answer: none. */
export async function approved(texts: Pick<Item, "key" | "version">[]): Promise<Set<string>> {
  if (!supabase()) return new Set();
  try {
    const list = new Set(await load());
    return new Set(texts.filter((t) => list.has(`${t.key} ${t.version}`)).map((t) => t.key));
  } catch (e) {
    console.error("approvals were not read", e instanceof Error ? e.message : "");
    return new Set();
  }
}
/** Whether all of them are. */
export const isApproved = async (...texts: Pick<Item, "key" | "version">[]) => (await approved(texts)).size === texts.length;
