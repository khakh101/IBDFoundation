import { z } from "zod";
import { common, handleForm } from "@/lib/forms";

const Body = z.object(common);

export const POST = (req: Request) =>
  handleForm(req, Body, "join_newsletter", (d) => ({ p_email: d.email, p_consent_version: "newsletter-2026-12" }));
