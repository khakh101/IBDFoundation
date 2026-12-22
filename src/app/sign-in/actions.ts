"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { email } from "@/lib/forms";
import { proClient, SIGNED_IN } from "@/lib/pro";

export type SignIn = "idle" | "invalid" | "wrong" | "limited" | "error";

export async function signIn(_: SignIn, form: FormData): Promise<SignIn> {
  const address = email.safeParse(form.get("email"));
  if (!address.success) return "invalid";
  const db = await proClient();
  if (!db) return "error";
  const { error } = await db.auth.signInWithPassword({ email: address.data, password: String(form.get("password") ?? "").slice(0, 200) });
  if (error) return error.status === 429 ? "limited" : error.status === 400 ? "wrong" : "error";
  (await cookies()).set(...SIGNED_IN);
  redirect("/members");
}

export type Link = "idle" | "sent" | "invalid" | "limited" | "error";

/** For the first login and for a forgotten password. The link proves that the address is theirs. */
export async function sendLink(_: Link, form: FormData): Promise<Link> {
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
  if (error) console.error("password email failed", error.code);
  // the same answer whether or not the address belongs to a member
  return !error ? "sent" : error.status === 429 ? "limited" : "error";
}

/** `proven`: the key from the email has been used, so the next try goes by the login it opened. */
export type Choice = { say: "idle" | "short" | "expired" | "weak" | "error"; proven?: boolean };

export async function choosePassword(before: Choice, form: FormData): Promise<Choice> {
  const password = String(form.get("password") ?? "");
  if (password.length < 10 || password.length > 72) return { ...before, say: "short" };
  const db = await proClient();
  if (!db) return { ...before, say: "error" };
  const key = form.get("key");
  if (typeof key === "string" && key && !before.proven) {
    // used here and not when the page opens, because mail filters open every link once
    const { error } = await db.auth.verifyOtp({ token_hash: key.slice(0, 200), type: "email" });
    if (error) return { say: "expired" };
    (await cookies()).set(...SIGNED_IN);
  } else if (!(await db.auth.getUser()).data.user) return { say: "expired" };
  const { error } = await db.auth.updateUser({ password });
  if (error && error.code !== "same_password") {
    console.error("password was not set", error.code);
    return { say: error.code === "weak_password" ? "weak" : error.code === "reauthentication_needed" ? "expired" : "error", proven: true };
  }
  await db.auth.signOut({ scope: "others" });
  redirect("/members");
}

export async function signOut() {
  await (await proClient())?.auth.signOut();
  (await cookies()).delete(SIGNED_IN[0]);
  redirect("/sign-in");
}
