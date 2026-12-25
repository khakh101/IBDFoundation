// The PDFs of both memberships. Members, professionals who have paid, and the team may open them.
import { leaflet } from "@/lib/leaflets";
import { account } from "@/lib/pro";

export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const me = await account();
  const paid = !!me?.until && me.until >= new Date().toISOString().slice(0, 10);
  if (!me?.member && !me?.staff && !paid) return Response.redirect(new URL("/sign-in", req.url), 303);
  const { file } = await params;
  const pdf = await leaflet(file);
  if (!pdf) return new Response("Not found", { status: 404 });
  const how = new URL(req.url).searchParams.has("save") ? "attachment" : "inline";
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `${how}; filename="ibd-foundation-${file.replace(/\.pdf$/, "")}.pdf"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" },
  });
}
