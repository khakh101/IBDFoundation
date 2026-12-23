"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ask, merge, type Line } from "@/lib/chat";
import { ChatBox, ChatLines } from "./ChatLines";

type News = { status: "open" | "team" | "closed" | null; online: boolean; told: boolean; lines: Line[] };

export function MemberChat() {
  const [lines, setLines] = useState<Line[]>([]);
  const [news, setNews] = useState<News | null>(null);
  const [lost, setLost] = useState(false);
  const last = useRef(0);
  const quiet = useRef(0);

  const look = useCallback(async () => {
    const n = await ask<News>(`/api/chat?after=${last.current}`);
    setLost(!n);
    if (!n) return;
    setNews(n);
    if (n.lines.length) {
      quiet.current = 0;
      last.current = Math.max(last.current, n.lines.at(-1)!.id);
      setLines((old) => merge(old, n.lines));
    }
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const round = async () => {
      if (!document.hidden) await look();
      // every 2.5 seconds while something happens, every 15 once it has been quiet for five minutes
      timer = setTimeout(round, quiet.current++ < 120 ? 2500 : 15000);
    };
    void round();
    return () => clearTimeout(timer);
  }, [look]);

  async function send(body: string) {
    const r = await ask<{ said: string }>("/api/chat", { body });
    if (r?.said !== "ok") return r?.said === "limited" ? "That is a lot of messages in an hour. Please wait a little." : "That was not sent. Please try again.";
    quiet.current = 0;
    await look();
    return null;
  }
  async function forget() {
    if (!window.confirm("Delete the whole conversation, for you and for us?") || !(await ask("/api/chat", undefined, "DELETE"))) return;
    last.current = 0;
    setLines([]);
  }

  return (
    <div className="chat">
      <p className="chat-now" role="status" data-on={news?.online || undefined}>
        {lost ? "We cannot reach the chat right now. Trying again." : !news ? "Opening the chat." : news.online ? "Somebody from our team is here now." : news.told ? "Nobody is here right now. We have emailed our team, and we email you when there is an answer." : "Nobody is here right now. Write anyway: your message waits for us, and the answer will wait for you here."}
      </p>
      <p className="chat-care">
        Our volunteers cannot give medical advice. If you feel very unwell, call NHS 111, or 999 in an emergency. <Link href="/urgent-help">Urgent help</Link>
      </p>
      {lines.length > 0 && <ChatLines lines={lines} own="member" them="You" />}
      {news?.status === "closed" && <p className="hint">This conversation was closed. Write again and it opens.</p>}
      <ChatBox label="Write a message" send={send} />
      {lines.length > 0 && (
        <button type="button" className="linklike" onClick={() => void forget()}>
          Delete this conversation
        </button>
      )}
    </div>
  );
}
