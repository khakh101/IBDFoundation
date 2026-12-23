import { mySaves, saveMine } from "@/app/members/keep";
import type { Account } from "@/journey/notebook";
import { parse } from "@/journey/questions";

/** The list in the member's account, or null for visitors and for members who keep it in the browser. */
export async function accountQuestions(): Promise<Account | null> {
  if (!document.cookie.includes("ibd-in=1")) return null;
  const kept = await mySaves();
  return kept.on ? { list: parse(kept.rows.questions?.[""]), save: (list) => saveMine([{ kind: "questions", key: "", data: list.length ? list : null }]) } : null;
}
