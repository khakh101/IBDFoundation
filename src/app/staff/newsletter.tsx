import { NewsletterDesk, type Issue } from "@/components/NewsletterDesk";
import type { Account, Signup } from "@/lib/audience";
import { canMail } from "@/lib/mail";
import type { Me } from "./lists";

export async function Newsletter({ me }: { me: Me }) {
  const [list, groups, issues] = await Promise.all([
    me.db.rpc("newsletter_people"),
    me.db.from("newsletter_groups").select("name,kinds").order("name"),
    me.db.from("newsletter_issues").select("id,subject,kinds,sent,done,created_at").order("created_at", { ascending: false }).limit(30),
  ]);
  const { signups, accounts } = (list.data as { signups: Signup[]; accounts: Account[] } | null) ?? { signups: [], accounts: [] };
  return <NewsletterDesk signups={signups} accounts={accounts} groups={(groups.data ?? []) as { name: string; kinds: string[] }[]} issues={(issues.data ?? []) as Issue[]} ready={canMail() && !!process.env.NEWSLETTER_SECRET} />;
}
