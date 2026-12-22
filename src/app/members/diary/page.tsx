import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Diary } from "@/components/tools/Diary";
import { memberOnly } from "@/lib/pro";
import { mySaves } from "../keep";

export const metadata: Metadata = { title: "Stool diary", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  const kept = await mySaves();
  return (
    <ToolPage title="Stool diary" lead="Tap a day, note each visit, and see your day and month at a glance. Print it for your appointment.">
      <Diary kept={kept} />
    </ToolPage>
  );
}
