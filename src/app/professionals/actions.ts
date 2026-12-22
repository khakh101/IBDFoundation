"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { email } from "@/lib/forms";
import { proClient } from "@/lib/pro";

export type SignIn = "idle" | "sent" | "invalid" | "limited" | "error";

export async function signIn(_: SignIn, form: FormData): Promise<SignIn> {
  const address = email.safeParse(form.get("email"));
  if (!address.success) return "invalid";
  const db = await proClient();
  if (!db) return "error";
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const { error } = await db.auth.signInWithOtp({
    email: address.data,
    options: { emailRedirectTo: `${host?.startsWith("localhost") ? "http" : "https"}://${host}/auth/confirm` },
  });
  if (error) console.error("sign-in email failed", error.code);
  // the same answer whether or not the address belongs to a member
  return !error ? "sent" : error.status === 429 ? "limited" : "error";
}

export async function signOut() {
  await (await proClient())?.auth.signOut();
  redirect("/professionals/sign-in");
}
