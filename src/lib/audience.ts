import { REASONS } from "./members";

export type Signup = { email: string; status: "pending" | "confirmed" | "unsubscribed"; since: string; linked_to: string | null };
export type Account = { email: string; name: string; reason: string | null; pro: boolean };
/** One reader, whatever number of addresses they signed up with. `to` is null when they must not be written to. */
export type Person = { key: string; name: string; emails: string[]; kinds: string[]; status: Signup["status"]; to: string | null };

/** Who somebody is: why they joined, "pro", or "none" for a newsletter reader without an account. */
export const KINDS: Record<string, string> = {
  ibd: "Has IBD", waiting: "Waiting for a diagnosis", carer: "Carer", family: "Family or friend", supporter: "Supporter", unsaid: "Member, reason not said", pro: "Professional", none: "Newsletter only",
};
export const READY: { name: string; kinds: string[] }[] = [
  { name: "Everyone", kinds: Object.keys(KINDS) },
  { name: "People with IBD", kinds: ["ibd", "waiting"] },
  { name: "Carers and family", kinds: ["carer", "family"] },
  { name: "All members", kinds: Object.keys(REASONS) },
  { name: "Professionals", kinds: ["pro"] },
];

export function people(signups: Signup[], accounts: Account[]): Person[] {
  const groups = new Map<string, Signup[]>();
  for (const s of signups) groups.set(s.linked_to ?? s.email, [...(groups.get(s.linked_to ?? s.email) ?? []), s]);
  return [...groups].map(([key, list]) => {
    const a = accounts.find((x) => x.email === key);
    // who stops one address must not get the same letter at another
    const status = list.some((s) => s.status === "unsubscribed") ? "unsubscribed" : list.some((s) => s.status === "confirmed") ? "confirmed" : "pending";
    const sure = list.filter((s) => s.status === "confirmed").map((s) => s.email);
    return {
      key, status, name: a?.name ?? "", emails: list.map((s) => s.email), kinds: a ? [...(a.reason ? [a.reason] : []), ...(a.pro ? ["pro"] : [])] : ["none"],
      to: status === "confirmed" ? (sure.includes(key) ? key : sure[0]) : null,
    };
  });
}
export const among = (list: Person[], kinds: string[]) => list.filter((p) => p.kinds.some((k) => kinds.includes(k)));

/** The same inbox behind different spellings: jo.smith+news@gmail.com is josmith@gmail.com. */
function inbox(email: string) {
  let [name, host] = email.split("@");
  name = name.split("+")[0];
  if (host === "googlemail.com") host = "gmail.com";
  if (host === "gmail.com") name = name.replaceAll(".", "");
  return `${name}@${host}`;
}
const letters = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");

/** Newsletter addresses that may belong to somebody with an account under another address. A person decides. */
export function doubles(signups: Signup[], accounts: Account[]) {
  return signups
    .filter((s) => !s.linked_to && !accounts.some((a) => a.email === s.email))
    .flatMap((s) => {
      const name = letters(s.email.split("@")[0]);
      return accounts.flatMap((a) => {
        const [first, ...rest] = a.name.split(" ").map(letters);
        const last = rest.at(-1) ?? "";
        const why =
          inbox(a.email) === inbox(s.email) ? "Same inbox, written differently"
          : name.length > 4 && letters(a.email.split("@")[0]) === name ? "Same name before the @"
          : last && name.length > 4 && [first + last, last + first, first[0] + last, first + last[0]].includes(name) ? `Looks like ${a.name}`
          : null;
        return why ? [{ email: s.email, account: a, why }] : [];
      });
    });
}
