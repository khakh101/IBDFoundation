import { cardHolder } from "@/lib/card-holder";
import { googleLink, wallets } from "@/lib/wallet";

export async function GET() {
  const h = wallets().google && (await cardHolder());
  return h ? new Response(null, { status: 303, headers: { Location: googleLink(h), "Cache-Control": "no-store" } }) : new Response(null, { status: 404 });
}
