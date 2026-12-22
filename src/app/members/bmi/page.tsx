import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Bmi } from "@/components/tools/Bmi";
import { memberOnly } from "@/lib/pro";
import { mySaves } from "../keep";

export const metadata: Metadata = { title: "BMI and weight tracker", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  const kept = await mySaves();
  return (
    <ToolPage title="BMI and weight tracker" lead="For adults. Not for use in pregnancy, or if you have or had an eating disorder." status="needs-review">
      <Bmi kept={kept} />
    </ToolPage>
  );
}
