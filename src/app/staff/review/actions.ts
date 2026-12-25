"use server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { APPROVALS } from "@/lib/approvals";
import { email } from "@/lib/forms";
import { invitation } from "@/lib/letters";
import { sendMail } from "@/lib/mail";
import { account, proClient } from "@/lib/pro";
import { papers } from "@/lib/review-state";
import { toReview } from "@/lib/reviews";
import { can } from "@/lib/staff";

// The database checks every one of these again.
const line = (min: number, max: number) => z.string().trim().min(min).max(max);

export type Invited = "idle" | "sent" | "unsent" | "invalid" | "error";
/** Founders only. Adds the task to what the person may already do. */
export async function inviteReviewer(_: Invited, f: FormData): Promise<Invited> {
  const d = z.object({ email, name: line(1, 80) }).safeParse(Object.fromEntries(f));
  if (!d.success) return "invalid";
  const me = await account();
  if (!me?.staff?.founder) return "error";
  const { data: old, error: unread } = await me.db.from("staff").select("name,founder,access,expires_on").eq("email", d.data.email).maybeSingle();
  if (unread) return "error";
  if (!old?.founder) {
    const { data } = await me.db.rpc("save_staff", { p_email: d.data.email, p_name: old?.name || d.data.name, p_founder: false, p_access: [...new Set([...(old?.access ?? []), "review"])], p_expires: old?.expires_on ?? null });
    if (data !== "ok") return "error";
  }
  revalidatePath("/staff");
  return (await sendMail(d.data.email, invitation(d.data.name))) ? "sent" : "unsent";
}

export type Profile = "idle" | "saved" | "invalid" | "photo" | "error";
const Details = z.object({ name: line(3, 120), gmc: z.string().trim().regex(/^\d{7}$/), job: line(2, 120), workplace: line(2, 160), interests: line(1, 1000), photo: z.string().max(400000), consent: z.literal("on") });
export async function saveProfile(_: Profile, f: FormData): Promise<Profile> {
  const d = Details.safeParse(Object.fromEntries(f));
  if (!d.success) return "invalid";
  if (d.data.photo && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(d.data.photo)) return "photo";
  const { name, gmc, job, workplace, interests, photo } = d.data;
  const { data, error } = (await (await proClient())?.rpc("save_reviewer", { p_name: name, p_gmc: gmc, p_job: job, p_workplace: workplace, p_interests: interests, p_photo: photo || null, p_consent_version: "reviewer-2026-12" })) ?? { data: null, error: { code: "" } };
  if (error?.code === "23502") return "photo"; // none was ever given
  if (data !== "ok") return "error";
  revalidatePath("/staff");
  redirect("/staff?show=review");
}

export type Verdict = "idle" | "comment" | "links" | "read" | "moved" | "error";
export async function sendReview(_: Verdict, f: FormData): Promise<Verdict> {
  const me = await account();
  if (!me?.staff || !can(me.staff, "review")) return "error";
  const item = (await toReview(me.db)).find((i) => i.key === f.get("page"));
  if (!item) return "error";
  if (item.version !== f.get("version")) return "moved";
  const verdict = f.get("verdict") === "approved" ? "approved" : f.get("verdict") === "changes" ? "changes" : null;
  if (!verdict) return "error";
  let comment = "", links: string[] = [];
  const wording = f.get("wording") === "on";
  if (verdict === "approved") {
    if (f.get("read") !== "on") return "read";
  } else {
    comment = String(f.get("comment") ?? "").trim().slice(0, 6000);
    if (!comment) return "comment";
    const found = papers(String(f.get("links") ?? ""));
    if (!found || (!found.length && !wording)) return "links";
    links = found;
  }
  const { data, error } = await me.db.rpc("save_review", { p_page: item.key, p_title: item.title, p_version: item.version, p_verdict: verdict, p_comment: comment, p_links: links, p_wording: verdict === "changes" && wording });
  if (data !== "ok") {
    console.error("review was not saved", error?.code ?? data);
    return "error";
  }
  updateTag(APPROVALS); // the draft note on the site follows
  revalidatePath("/staff");
  redirect(`/staff?show=review&said=${verdict}`);
}

export async function settleReview(f: FormData) {
  const { error } = (await (await proClient())?.from("page_reviews").update({ handled: f.get("handled") === "yes" }).eq("id", z.uuid().parse(f.get("id")))) ?? { error: null };
  if (error) console.error("page_reviews was not changed", error.code);
  updateTag(APPROVALS); // the draft note on the site follows
  revalidatePath("/staff");
}
export async function checkReviewer(f: FormData) {
  await (await proClient())?.rpc("check_reviewer", { p_email: email.parse(f.get("email")), p_gmc: String(f.get("gmc")) });
  updateTag(APPROVALS); // the draft note on the site follows
  revalidatePath("/staff");
}
