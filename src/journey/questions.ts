// "My questions": what somebody wants to ask their doctor or IBD nurse, and what they were told.
// No framework and no server code, so the journey, the planner and the members' area can share it.
export type Question = { q: string; who?: "doctor" | "nurse"; a?: string };
/** Our own short answer to a question we suggest. */
export type Answer = { text: string; href: string; label: string };

export const KEY = "ibdQuestions";
export const LIMIT = 50;
export const LONGEST = { q: 300, a: 600 };
export const WHO = { "": "Doctor or IBD nurse", doctor: "Doctor", nurse: "IBD nurse" } as const;

/** Reads a stored list. The first version kept plain text. */
export function parse(v: unknown): Question[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x): Question => (typeof x === "string" ? { q: x } : { q: String(x?.q ?? ""), ...(x?.who in WHO && x.who && { who: x.who }), ...(typeof x?.a === "string" && x.a && { a: x.a }) }))
    .filter((x) => x.q)
    .slice(0, LIMIT);
}
export const has = (list: Question[], q: string) => list.some((x) => x.q === q);
/** Two lists as one. Where both have a question, a noted answer is never lost. */
export const join = (a: Question[], b: Question[]) => [...a.map((x) => (x.a ? x : { ...x, ...b.find((y) => y.q === x.q && y.a) })), ...b.filter((y) => !has(a, y.q))].slice(0, LIMIT);
