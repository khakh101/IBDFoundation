import type { NextRequest } from "next/server";
import { z } from "zod";
import { callTeam } from "@/lib/chat-calls";
import { LONGEST } from "@/lib/chat";
import { proClient } from "@/lib/pro";

// The conversation of the signed-in member. The database works out whose it is.
const no = (status: number) => Response.json({ error: true }, { status });

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.has("peek")) {
    const { data } = (await (await proClient())?.rpc("my_chat_peek")) ?? { data: null };
    return data ? Response.json(data) : no(403);
  }
  const { data, error } = (await (await proClient())?.rpc("my_chat", { p_after: Number(req.nextUrl.searchParams.get("after")) || 0 })) ?? { data: null, error: true };
  return error || !data ? no(403) : Response.json(data);
}

const Said = z.object({ body: z.string().trim().min(1).max(LONGEST) });
export async function POST(req: Request) {
  const d = Said.safeParse(await req.json().catch(() => null));
  if (!d.success) return no(400);
  const db = await proClient();
  const { data, error } = (await db?.rpc("say_in_chat", { p_body: d.data.body })) ?? { data: null, error: true };
  if (error || !db) return no(403);
  return Response.json({ said: data, told: data === "ok" && (await callTeam(db)) });
}

export async function DELETE() {
  const { error } = (await (await proClient())?.rpc("delete_my_chat")) ?? { error: true };
  return error ? no(403) : Response.json({ ok: true });
}
