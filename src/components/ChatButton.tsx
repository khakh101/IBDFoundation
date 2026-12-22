"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** On every page of the members' area except the chat itself. */
export function ChatButton({ unread }: { unread: number }) {
  if (usePathname() === "/members/chat") return null;
  return (
    <Link className="btn chat-btn" href="/members/chat">
      Chat with us{unread > 0 && <span className="chat-count">{unread} new</span>}
    </Link>
  );
}
