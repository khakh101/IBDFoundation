import { ChatButton } from "@/components/ChatButton";
import { account } from "@/lib/pro";

export default async function MembersLayout({ children }: { children: React.ReactNode }) {
  const me = await account();
  const unread = me?.member ? ((await me.db.rpc("my_chat_unread")).data as number | null) : null;
  return (
    <>
      {children}
      {me?.member && <ChatButton unread={unread ?? 0} />}
    </>
  );
}
