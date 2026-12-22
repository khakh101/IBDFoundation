import type { Metadata } from "next";
import { MemberChat } from "@/components/MemberChat";
import { ToolPage } from "@/components/ToolPage";
import { memberOnly } from "@/lib/pro";

export const metadata: Metadata = { title: "Live chat", robots: { index: false } };

export default async function Page() {
  await memberOnly();
  return (
    <ToolPage title="Live chat" lead="Write to our volunteers. They see your first name, not your email address or your notes.">
      <MemberChat />
    </ToolPage>
  );
}
