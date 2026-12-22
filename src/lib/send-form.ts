export type FormResult = "ok" | "limited" | "not_configured" | "error";

export async function sendForm(url: string, body: object): Promise<FormResult> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return res.ok ? "ok" : res.status === 429 ? "limited" : res.status === 503 ? "not_configured" : "error";
  } catch {
    return "error";
  }
}
