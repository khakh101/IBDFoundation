import { z } from "zod";
import { handleForm } from "@/lib/forms";

const mark = z.number().int().min(1).max(5).nullable();
const Body = z.object({
  page: z.string().regex(/^\/[a-z0-9/-]{0,120}$/),
  useful: z.boolean(),
  length: mark,
  clarity: mark,
  answered: mark,
  comment: z.string().trim().max(2000),
  website: z.string().nullish(),
});

export const POST = (req: Request) =>
  handleForm(req, Body, "send_feedback", (d) => ({ p_page: d.page, p_useful: d.useful, p_length: d.length, p_clarity: d.clarity, p_answered: d.answered, p_comment: d.comment }));
