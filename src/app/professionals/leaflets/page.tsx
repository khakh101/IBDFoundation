import type { Metadata } from "next";
import { Leaflets } from "@/components/Leaflets";
import { LogOut, ProClosed, ProTabs } from "@/components/ProFrame";
import { LEAFLET_STATUS } from "@/lib/leaflets";
import { membership } from "@/lib/pro";

export const metadata: Metadata = { title: "Leaflets for patients", robots: { index: false } };

export default async function ProLeaflets() {
  const { db, email, until, active } = await membership();
  if (!db || !active) return <ProClosed title="Leaflets for patients" email={email} until={until} />;
  return (
    <article className="page">
      <header className="page-head">
        <h1>Leaflets for patients</h1>
        <p className="lead">Email or print as many as you like. Type your team&rsquo;s names and numbers in once, save that copy, and give it to every patient.</p>
        {LEAFLET_STATUS !== "reviewed" && <p className="page-review">Drafts, awaiting medical review. Please read a leaflet before you hand it out, and tell us what to correct.</p>}
      </header>
      <ProTabs at="leaflets" />
      <Leaflets />
      <LogOut />
    </article>
  );
}
