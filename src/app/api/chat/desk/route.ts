import type { NextRequest } from "next/server";
import { z } from "zod";
import { callMember } from "@/lib/chat-calls";
import { LONGEST } from "@/lib/chat";
import { proClient } from "@/lib/pro";

// The volunteers' side. The database answers only somebody who has the chat among their permissions.
const no = (status: number) => Response.json({ error: true }, { status });

export async function GET(req: NextRequest) {
  const db = await proClient();
  const id = z.uuid().safeParse(req.nextUrl.searchParams.get("id"));
  const [list, lines] = await Promise.all([db?.rpc("chat_list", { p_here: req.nextUrl.searchParams.get("here") !== "0" }), id.success ? db?.rpc("chat_read", { p_id: id.data, p_after: Number(req.nextUrl.searchParams.get("after")) || 0 }) : null]);
  return list?.data ? Response.json({ list: list.data, lines: lines?.data ?? [] }) : no(403);
}

const Act = z.union([
  z.object({ id: z.uuid(), body: z.string().trim().min(1).max(LONGEST) }),
  z.object({ id: z.uuid(), status: z.enum(["open", "team", "closed"]) }),
]);
export async function POST(req: Request) {
  const d = Act.safeParse(await req.json().catch(() => null));
  if (!d.success) return no(400);
  const db = await proClient();
  const a = d.data;
  const { data, error } = (await ("body" in a ? db?.rpc("chat_reply", { p_id: a.id, p_body: a.body }) : db?.rpc("chat_mark", { p_id: a.id, p_status: a.status }))) ?? { data: null, error: true };
  if (db && "body" in a && data === "ok") await callMember(db, a.id);
  return error || data === "closed" ? no(403) : Response.json({ said: data ?? "ok" });
}
