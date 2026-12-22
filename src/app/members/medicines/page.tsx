import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Medicines } from "@/components/tools/Medicines";
import { memberOnly } from "@/lib/pro";
import data from "../../../../content/medicines.json";

export const metadata: Metadata = { title: "How to take my medicines", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  return (
    <ToolPage title="How to take my medicines" lead="Milk, meals, other tablets, missed doses. Choose what you take and see what matters." status={data.status}>
      <Medicines />
    </ToolPage>
  );
}
