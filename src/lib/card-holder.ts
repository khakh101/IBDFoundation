import "server-only";
import { daysUntil } from "./members";
import { account } from "./pro";
import type { Holder } from "./wallet";

/** The signed-in member, if the toilet card is theirs to have: they have IBD and the membership runs. */
export async function cardHolder(): Promise<Holder | null> {
  const m = (await account())?.member;
  return m && m.reason === "ibd" && daysUntil(m.renews_on) >= 0 ? { name: `${m.first_name} ${m.last_name}`, email: m.email, until: m.renews_on } : null;
}
