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

export type Member = {
  email: string; first_name: string; last_name: string; address: string; postcode: string; reason: string;
  wants_kit: boolean; kit_sent_on: string | null; newsletter: boolean; joined_on: string; renews_on: string;
};

export const day = (d: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d));
/** Founders have accounts without an end; the database gives them the last day there is. */
export const endless = (d: string) => d.startsWith("9999");
export const today = () => new Date().toISOString().slice(0, 10);
export const daysUntil = (d: string) => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
