"use client";
import { useEffect, useId, useRef, useState } from "react";
import { LONGEST, type Line } from "@/lib/chat";

const when = (at: string) => {
  const d = new Date(at);
  return d.toLocaleString("en-GB", d.toDateString() === new Date().toDateString() ? { timeStyle: "short" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

/** `own`: which side is reading. Its lines stand on the right. */
export function ChatLines({ lines, own, them }: { lines: Line[]; own: "member" | "team"; them: string }) {
  const end = useRef<HTMLOListElement>(null);
  const last = lines.at(-1)?.id;
  useEffect(() => {
    // in braces: newer browsers give back a promise here, which React would take for a clean-up
    end.current?.scrollTo({ top: end.current.scrollHeight });
  }, [last]);
  return (
    <ol ref={end} className="chat-lines" role="log" aria-label="Conversation" tabIndex={0}>
      {lines.map((l) => {
        const me = l.mine === (own === "member");
        return (
          <li key={l.id} data-me={me || undefined}>
            <span>
              {me && own === "member" ? "You" : l.mine ? them : `${l.name}, IBD Foundation`} <time dateTime={l.at}>{when(l.at)}</time>
            </span>
            <p>{l.body}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** Enter sends, Shift and Enter starts a new line. */
export function ChatBox({ label, send }: { label: string; send: (body: string) => Promise<string | null> }) {
  const id = useId();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    const wrong = await send(text.trim());
    setBusy(false);
    setSaid(wrong ?? "");
    if (!wrong) setText("");
  }
  return (
    <form className="chat-box" onSubmit={submit}>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <textarea id={id} rows={2} maxLength={LONGEST} placeholder={label} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && (e.preventDefault(), void submit())} />
      <button className="btn j-go" disabled={busy || !text.trim()}>
        Send
      </button>
      <p role="alert">{said}</p>
    </form>
  );
}
