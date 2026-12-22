import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Foods } from "@/components/tools/Foods";
import { memberOnly } from "@/lib/pro";
import data from "../../../../content/nutrients.json";

export const metadata: Metadata = { title: "Foods and vitamins", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  return (
    <ToolPage title="Foods and vitamins" lead="What each one does, where to find it, and when food is not enough." status={data.status}>
      <Foods />
    </ToolPage>
  );
}
