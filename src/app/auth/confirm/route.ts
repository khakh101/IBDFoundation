import { NextResponse, type NextRequest } from "next/server";
import { proClient } from "@/lib/pro";

/** Where the link in the sign-in email leads. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const db = await proClient();
  const ok = !!code && !!db && !(await db.auth.exchangeCodeForSession(code)).error;
  const to = req.nextUrl.clone();
  to.pathname = ok ? "/professionals/library" : "/professionals/sign-in";
  to.search = ok ? "" : "?link=expired";
  return NextResponse.redirect(to);
}
