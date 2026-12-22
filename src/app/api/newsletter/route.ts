import { z } from "zod";
import { common, handleForm } from "@/lib/forms";
import { newsletter } from "@/lib/letters";
import { sendMail } from "@/lib/mail";
import { wishPath } from "@/lib/newsletter-link";

const Body = z.object(common);

export const POST = (req: Request) =>
  handleForm(req, Body, "join_newsletter", (d) => ({ p_email: d.email, p_consent_version: "newsletter-2026-12b" }), (d) => sendMail(d.email, newsletter(wishPath("join", d.email))));
