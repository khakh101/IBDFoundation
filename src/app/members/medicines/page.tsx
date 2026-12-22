import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Medicines } from "@/components/tools/Medicines";
import { memberOnly } from "@/lib/pro";
import data from "../../../../content/medicines.json";
import { mySaves } from "../keep";

export const metadata: Metadata = { title: "How to take my medicines", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  const kept = await mySaves();
  return (
    <ToolPage title="How to take my medicines" lead="Milk, meals, other tablets, missed doses. Choose what you take and see what matters." status={data.status}>
      <Medicines kept={kept} />
    </ToolPage>
  );
}
