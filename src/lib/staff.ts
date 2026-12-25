/** The parts of the team desk somebody can be given. Founders have all of them, and the team itself. Keep in step with public.staff. */
export const PARTS = {
  numbers: { tab: "Numbers", may: "See the numbers" },
  chat: { tab: "Live chat", may: "Answer the live chat" },
  messages: { tab: "Messages", may: "Read messages from the contact forms" },
  members: { tab: "Members", may: "See members and post kits" },
  professionals: { tab: "Professionals", may: "Add and renew professionals" },
  materials: { tab: "Material requests", may: "Handle material requests" },
  newsletter: { tab: "Newsletter", may: "Manage and send the newsletter" },
  review: { tab: "Page reviews", may: "Review medical pages (doctors with a GMC number)" },
  feedback: { tab: "Page feedback", may: "Read page feedback" },
} as const;
export type Part = keyof typeof PARTS | "team";
export type StaffMember = { name: string; founder: boolean; access: string[]; expires_on: string | null };
export const can = (s: StaffMember, p: Part) => s.founder || s.access.includes(p);
