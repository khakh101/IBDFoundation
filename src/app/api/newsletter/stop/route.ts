import type { NextRequest } from "next/server";
import { grant, wishFrom } from "@/lib/newsletter-link";

/** The "unsubscribe" button that mail programs show themselves (RFC 8058). */
export async function POST(req: NextRequest) {
  const w = wishFrom(Object.fromEntries(req.nextUrl.searchParams));
  return new Response(null, { status: w?.wish === "stop" && (await grant(w)) ? 200 : 400 });
}
