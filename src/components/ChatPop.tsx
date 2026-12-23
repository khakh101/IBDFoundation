"use client";
// The live chat at the side of every page, for logged-in members. Whoever answers it sees how many are waiting.
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ask } from "@/lib/chat";
import { MemberChat } from "./MemberChat";

type Peek = { member: boolean; unread: number; talking: boolean; waiting: number | null };

export const ChatPop = () => (
  <Suspense>
    <Pop />
  </Suspense>
);

function Pop() {
  const page = usePathname();
  const desk = useSearchParams().get("show") === "chat" && page === "/staff";
  const [peek, setPeek] = useState<Peek | null>(null);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const was = useRef(false);

  const look = useCallback(async () => {
    // the mark only saves visitors a question; the database decides
    const p = document.cookie.includes("ibd-in=1") ? await ask<Peek>("/api/chat?peek=1") : null;
    setPeek(p);
    return p;
  }, []);
  useEffect(() => {
    if (open) return;
    let timer: ReturnType<typeof setTimeout>;
    let gone = false;
    const round = async () => {
      const p = document.hidden ? undefined : await look();
      // logged out, or neither a member nor at the desk: nothing to ask again on this page
      if (gone || p === null || (p && !p.member && p.waiting === null)) return;
      timer = setTimeout(round, p?.talking || p?.waiting != null ? 15_000 : 60_000);
    };
    void round();
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [look, open, page]);
  useEffect(() => {
    if (open) panel.current?.querySelector("textarea")?.focus({ preventScroll: true });
    // the button can take the focus only once it is shown again
    else if (was.current) button.current?.focus();
    was.current = open;
  }, [open]);
  const close = () => setOpen(false);

  if (!peek || page.startsWith("/sign-in")) return null;
  if (peek.waiting !== null)
    return desk ? null : (
      <Link className="btn chat-btn" href="/staff?show=chat">
        <Bubble /> <span className="chat-word">Chat desk</span>
        {peek.waiting > 0 && <span className="chat-count">{peek.waiting} waiting</span>}
      </Link>
    );
  if (!peek.member || page === "/members/chat") return null;
  return (
    <>
      <button ref={button} type="button" className="btn chat-btn" aria-expanded={open} aria-controls="chat-pop" hidden={open} onClick={() => setOpen(true)}>
        <Bubble /> <span className="chat-word">Chat with us</span>
        {peek.unread > 0 && <span className="chat-count">{peek.unread} new</span>}
      </button>
      <p className="sr-only" role="status">
        {!open && peek.unread > 0 && "You have a new answer in the live chat."}
      </p>
      {open && (
        <section ref={panel} id="chat-pop" className="chat-pop" aria-labelledby="chat-pop-t" onKeyDown={(e) => e.key === "Escape" && close()}>
          <header>
            <h2 id="chat-pop-t">Live chat</h2>
            <Link href="/members/chat">Full page</Link>
            <button type="button" aria-label="Close the chat" onClick={close}>
              &times;
            </button>
          </header>
          <MemberChat />
        </section>
      )}
    </>
  );
}

const Bubble = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
    <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="currentColor" />
  </svg>
);
