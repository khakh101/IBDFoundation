import type { Metadata } from "next";
import { Leaflets } from "@/components/Leaflets";
import { ToolPage } from "@/components/ToolPage";
import { LEAFLET_STATUS } from "@/lib/leaflets";
import { memberOnly } from "@/lib/pro";

export const metadata: Metadata = { title: "Leaflets and charts", robots: { index: false } };

export default async function MemberLeaflets() {
  await memberOnly();
  return (
    <ToolPage title="Leaflets and charts" status={LEAFLET_STATUS} lead="Type into them on your phone or computer and save them, or print only the ones you need. It saves paper, and you do not have to wait for the post.">
      <Leaflets />
      <p>What you type stays on your own device. We never see it.</p>
    </ToolPage>
  );
}
