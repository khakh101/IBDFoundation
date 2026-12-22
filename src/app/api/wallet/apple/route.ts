import { cardHolder } from "@/lib/card-holder";
import { applePass, wallets } from "@/lib/wallet";

export async function GET() {
  const h = wallets().apple && (await cardHolder());
  if (!h) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(await applePass(h)), {
    headers: { "Content-Type": "application/vnd.apple.pkpass", "Content-Disposition": 'attachment; filename="ibd-foundation-card.pkpass"', "Cache-Control": "no-store" },
  });
}
