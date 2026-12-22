export type Line = { id: number; mine: boolean; name: string; body: string; at: string };
export type Talk = { id: string; name: string; status: "open" | "team" | "closed"; waiting: boolean; last_at: string; last: string | null };
export const LONGEST = 2000;

export async function ask<T>(url: string, body?: object, method = body ? "POST" : "GET"): Promise<T | null> {
  try {
    const r = await fetch(url, { method, cache: "no-store", ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
/** Adds what is new; two answers that cross each other do no harm. */
export const merge = (old: Line[], fresh: Line[]) => [...old, ...fresh.filter((f) => !old.some((o) => o.id === f.id))].sort((a, b) => a.id - b.id);
