import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Diary } from "@/components/tools/Diary";
import { memberOnly } from "@/lib/pro";

export const metadata: Metadata = { title: "Symptom diary", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  return (
    <ToolPage title="Symptom diary" lead="One minute a day, and your team sees at a glance how you are. It stays in this browser: we cannot read it, and it does not move to another device.">
      <Diary />
    </ToolPage>
  );
}
