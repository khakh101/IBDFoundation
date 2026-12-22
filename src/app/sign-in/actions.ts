"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { email } from "@/lib/forms";
import { proClient, SIGNED_IN } from "@/lib/pro";

export type SignIn = "idle" | "sent" | "invalid" | "wrong" | "limited" | "error";

export async function signIn(_: SignIn, form: FormData): Promise<SignIn> {
  const address = email.safeParse(form.get("email"));
  if (!address.success) return "invalid";
  const db = await proClient();
  if (!db) return "error";

  // only accounts the foundation set up with a password have one; everybody else uses the link
  const password = form.get("password");
  if (typeof password === "string" && password) {
    const { error } = await db.auth.signInWithPassword({ email: address.data, password: password.slice(0, 200) });
    if (error) return error.status === 429 ? "limited" : error.status === 400 ? "wrong" : "error";
    (await cookies()).set(...SIGNED_IN);
    redirect("/members");
  }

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
  (await cookies()).delete(SIGNED_IN[0]);
  redirect("/sign-in");
}
