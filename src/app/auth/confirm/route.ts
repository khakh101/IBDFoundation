import { NextResponse, type NextRequest } from "next/server";
import { proClient, SIGNED_IN } from "@/lib/pro";

/** Where Supabase's standard email leads. With the template in docs/NEEDS.md the link goes straight to /sign-in/password. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const db = await proClient();
  const ok = !!code && !!db && !(await db.auth.exchangeCodeForSession(code)).error;
  const to = req.nextUrl.clone();
  to.pathname = ok ? "/sign-in/password" : "/sign-in/new";
  to.search = ok ? "" : "?link=expired";
  const res = NextResponse.redirect(to);
  if (ok) res.cookies.set(...SIGNED_IN);
  return res;
}
