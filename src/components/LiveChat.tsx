"use client";
import Link from "next/link";
import { useState } from "react";
import { readConsent, saveConsent } from "@/lib/consent";

// Free live chat from tawk.to. Nothing is loaded from them until the visitor agrees, and the button
// only exists once the foundation has an account: NEXT_PUBLIC_TAWK_ID="property/widget".
const ID = process.env.NEXT_PUBLIC_TAWK_ID;

export function LiveChat() {
  const [state, setState] = useState<"idle" | "ask" | "on">("idle");
  if (!ID || !/^[\w-]+\/[\w-]+$/.test(ID) || state === "on") return null;

  function start() {
    saveConsent({ chat: true });
    const s = document.createElement("script");
    s.src = `https://embed.tawk.to/${ID}`;
    s.async = true;
    (window as unknown as { Tawk_API: object }).Tawk_API = { onLoad: () => (window as unknown as { Tawk_API: { maximize(): void } }).Tawk_API.maximize() };
    document.body.append(s);
    setState("on");
  }
  return (
    <div className="chat">
      {state === "ask" && (
        <div className="chat-ask" role="dialog" aria-label="Start a chat">
          <p>The chat is run by tawk.to, which sets cookies and sees what you type. We cannot give medical advice. If you feel very unwell, call NHS 111, or 999 in an emergency.</p>
          <p>
            <Link href="/privacy">Privacy</Link>
          </p>
          <button type="button" className="btn j-go" onClick={start}>
            Start the chat
          </button>
        </div>
      )}
      <button type="button" className="btn chat-btn" aria-expanded={state === "ask"} onClick={() => (state === "ask" ? setState("idle") : readConsent()?.chat ? start() : setState("ask"))}>
        {state === "ask" ? "Close" : "Chat with us"}
      </button>
    </div>
  );
}
