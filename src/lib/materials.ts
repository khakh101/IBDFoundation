export const MATERIALS = [
  { id: "packs", name: "Membership packs", text: "The welcome kit our members get, ready to hand to a patient." },
  { id: "booklets", name: "Booklets", text: "What you need to know, in A5: condition, medicines, danger signs." },
  { id: "lanyards", name: "Lanyards", text: "To keep a toilet card or radar key to hand." },
  { id: "pins", name: "Pins", text: "A small sign for those who know." },
] as const;

export type Amounts = Record<(typeof MATERIALS)[number]["id"], number>;
/** Keep in step with the checks on public.material_requests. */
export const MOST = 500;
export const share = (percent: number) => ({ 0: "none, please send it free", 25: "about a quarter", 50: "about half", 75: "about three quarters", 100: "all of it" })[percent] ?? "";

export const STATUS: Record<string, string> = { new: "We will contact you to confirm", confirmed: "Confirmed, waiting to be posted", sent: "Posted" };

export type MaterialRequest = Amounts & {
  id: string; email: string; first_name: string; last_name: string; organisation: string; phone: string; address: string; postcode: string;
  distributor: string; contribution: number; status: "new" | "confirmed" | "sent"; created_at: string;
};
