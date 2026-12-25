import { z } from "zod";
import { common, handleForm } from "@/lib/forms";
import { contact } from "@/lib/letters";
import { sendMail } from "@/lib/mail";

const Body = z.object({
  ...common,
  topic: z.enum(["general", "membership", "gift", "hardship", "letter", "event", "review", "professional", "volunteer", "partner", "donate", "fundraise", "research", "story", "accessibility", "correction", "privacy"]),
  name: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(4000),
});

export const POST = (req: Request) =>
  handleForm(req, Body, "send_message", (d) => ({ p_topic: d.topic, p_name: d.name, p_email: d.email, p_message: d.message, p_consent_version: "contact-2026-12" }), (d) => sendMail(d.email, contact(d.topic)));
