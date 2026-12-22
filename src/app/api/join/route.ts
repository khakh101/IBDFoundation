import { z } from "zod";
import { common, handleForm } from "@/lib/forms";
import { welcome } from "@/lib/letters";
import { sendMail } from "@/lib/mail";
import { CONSENT, REASONS } from "@/lib/members";

const text = (max: number) => z.string().trim().min(1).max(max);
const Body = z
  .object({
    ...common,
    first: text(80),
    last: text(80),
    address: z.string().trim().max(400),
    postcode: z.string().trim().max(12),
    reason: z.enum(Object.keys(REASONS) as [string, ...string[]]),
    kit: z.boolean(),
    newsletter: z.boolean(),
  })
  .refine((d) => !d.kit || (d.address && d.postcode));

export const POST = (req: Request) =>
  handleForm(req, Body, "join_members", (d) => ({
    p_first: d.first, p_last: d.last, p_email: d.email, p_address: d.address, p_postcode: d.postcode, p_reason: d.reason,
    p_kit: d.kit, p_newsletter: d.newsletter, p_consent_version: CONSENT,
  }), (d) => sendMail(d.email, welcome(d.kit)));
