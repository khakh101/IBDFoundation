import { NextResponse, type NextRequest } from "next/server";
import { proClient, SIGNED_IN } from "@/lib/pro";

/** Where the link in the sign-in email leads. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const db = await proClient();
  const ok = !!code && !!db && !(await db.auth.exchangeCodeForSession(code)).error;
  const to = req.nextUrl.clone();
  to.pathname = ok ? "/members" : "/sign-in";
  to.search = ok ? "" : "?link=expired";
  const res = NextResponse.redirect(to);
  if (ok) res.cookies.set(...SIGNED_IN);
  return res;
}
