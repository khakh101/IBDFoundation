/** Why somebody joins. Keep in step with the check on public.members. */
export const REASONS: Record<string, string> = {
  ibd: "I have Crohn's disease, ulcerative colitis or microscopic colitis",
  waiting: "I am waiting for a diagnosis",
  carer: "I care for someone with IBD",
  family: "Someone close to me has IBD",
  supporter: "I want to support the foundation",
  unsaid: "I would rather not say",
};
/** Change this when the consent text on the join form changes. */
export const CONSENT = "member-2026-12b";

/** The toilet card and the radar key go to people who have told us that they have IBD. Everybody else gets a simple card. */
export const hasIbd = (reason: string) => reason === "ibd";
export const kitFor = (reason: string) => (hasIbd(reason) ? "a toilet card, a radar key, a booklet, a lanyard and a pin" : "a member card, a lanyard and a pin");

export type Member = {
  email: string; first_name: string; last_name: string; address: string; postcode: string; reason: string;
  wants_kit: boolean; kit_sent_on: string | null; reminded_on: string | null; newsletter: boolean; joined_on: string; renews_on: string;
};

export const day = (d: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d));
/** Founders have accounts without an end; the database gives them the last day there is. */
export const endless = (d: string) => d.startsWith("9999");
export const today = () => new Date().toISOString().slice(0, 10);
export const daysUntil = (d: string) => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
/** One reminder in the last 30 days, and one after the end; nothing once the end is two months ago. */
export function dueReminder({ renews_on, reminded_on }: Pick<Member, "renews_on" | "reminded_on">) {
  const left = daysUntil(renews_on);
  if (left > 30 || left < -60) return false;
  return !reminded_on || (left >= 0 ? daysUntil(reminded_on) - left < -30 : reminded_on <= renews_on);
}
