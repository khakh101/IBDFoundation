export type FormResult = "ok" | "mailed" | "limited" | "not_configured" | "error";

/** The form has worked, with or without a confirmation by email. */
export const done = (s: string) => s === "ok" || s === "mailed";

export async function sendForm(url: string, body: object): Promise<FormResult> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) return (await res.json()).mailed ? "mailed" : "ok";
    return res.status === 429 ? "limited" : res.status === 503 ? "not_configured" : "error";
  } catch {
    return "error";
  }
}
