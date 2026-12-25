import type { Metadata } from "next";
import { MaterialsForm } from "@/components/MaterialsForm";
import { LogOut, ProClosed, ProTabs } from "@/components/ProFrame";
import { MATERIALS, STATUS, type MaterialRequest } from "@/lib/materials";
import { day } from "@/lib/members";
import { membership } from "@/lib/pro";

export const metadata: Metadata = { title: "Request materials", robots: { index: false } };

export default async function Materials() {
  const { db, email, until, active } = await membership();
  if (!db || !active) return <ProClosed title="Request materials" email={email} until={until} />;
  const mine = ((await db.rpc("my_material_requests")).data ?? []) as MaterialRequest[];
  return (
    <article className="page">
      <header className="page-head">
        <h1>Request materials</h1>
        <p className="lead">Packs and more to hand to your patients, free with your membership. Our goal is that every IBD nurse has them ready, so that patients get one as soon as possible.</p>
      </header>
      <ProTabs at="materials" />
      <MaterialsForm email={email!} last={mine[0]} />
      {mine.length > 0 && (
        <section aria-labelledby="mine-t">
          <h2 id="mine-t">Your requests</h2>
          <ul className="desk">
            {mine.map((r) => (
              <li key={r.id}>
                <p>
                  <strong>{MATERIALS.filter((m) => r[m.id]).map((m) => `${r[m.id]} ${m.name.toLowerCase()}`).join(", ")}</strong> <time dateTime={r.created_at}>{day(r.created_at)}</time>
                </p>
                <p>{STATUS[r.status]}.</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <LogOut />
    </article>
  );
}
