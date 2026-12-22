import type { Metadata } from "next";
import { ToolPage } from "@/components/ToolPage";
import { Bmi } from "@/components/tools/Bmi";
import { memberOnly } from "@/lib/pro";

export const metadata: Metadata = { title: "BMI and weight change", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  return (
    <ToolPage title="BMI and weight change" lead="For adults. Not for use in pregnancy, or if you have or had an eating disorder." status="needs-review">
      <Bmi />
    </ToolPage>
  );
}
