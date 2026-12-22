import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Questions } from "@/components/tools/Questions";
import { memberOnly } from "@/lib/pro";
import { mySaves } from "../keep";

export const metadata: Metadata = { title: "My questions", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  const kept = await mySaves();
  return (
    <ToolPage title="My questions" lead="Everything you want to ask at your next appointment, in one list.">
      <Questions kept={kept} />
    </ToolPage>
  );
}
