"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ask, merge, type Line, type Talk } from "@/lib/chat";
import { ChatBox, ChatLines } from "./ChatLines";

/** a forgotten tab is nobody at the desk: members would wait for it, and no email would go out */
const AWAY = 10 * 60_000;
const STATUS = { open: "Open", team: "For a founder", closed: "Closed" };

export function ChatDesk() {
  const [list, setList] = useState<Talk[] | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [id, setId] = useState<string | null>(null);
  const [lost, setLost] = useState(false);
  const [old, setOld] = useState(false);
  const [away, setAway] = useState(false);
  const active = useRef(0);
  const at = useRef({ id: null as string | null, last: 0 });

  const look = useCallback(async () => {
    const { id, last } = at.current;
    const here = Date.now() - active.current < AWAY;
    setAway(!here);
    const n = await ask<{ list: Talk[]; lines: Line[] }>(`/api/chat/desk?here=${+here}${id ? `&id=${id}&after=${last}` : ""}`);
    setLost(!n);
    if (!n) return;
    setList(n.list);
    const waiting = n.list.filter((t) => t.waiting).length;
    document.title = `${waiting ? `(${waiting}) ` : ""}Live chat | IBD Foundation`;
    // somebody may have opened another conversation in the meantime
    if (at.current.id !== id || !n.lines.length) return;
    at.current.last = Math.max(at.current.last, n.lines.at(-1)!.id);
    setLines((o) => merge(o, n.lines));
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const moved = () => (active.current = Date.now());
    moved();
    const signs = ["pointermove", "pointerdown", "keydown", "scroll"];
    signs.forEach((s) => window.addEventListener(s, moved, { passive: true }));
    // it goes on in a hidden tab too, so that the title shows who is waiting
    const round = async () => {
      await look();
      timer = setTimeout(round, document.hidden ? 20000 : 3000);
    };
    void round();
    return () => {
      clearTimeout(timer);
      signs.forEach((s) => window.removeEventListener(s, moved));
    };
  }, [look]);

  const open = (to: string) => {
    if (to === id) return;
    at.current = { id: to, last: 0 };
    setId(to);
    setLines([]);
    void look();
  };
  const talk = list?.find((t) => t.id === id);
  const mark = async (status: Talk["status"]) => {
    await ask("/api/chat/desk", { id, status });
    await look();
  };
  const shown = (list ?? []).filter((t) => old || t.status !== "closed" || t.id === id);

  return (
    <>
      <p role="status">{lost ? "No connection to the chat. Trying again." : list ? `${list.filter((t) => t.waiting).length} waiting for an answer. ${away ? "You have been away for ten minutes, so members are told that nobody is here." : "While you are on this page, members see that somebody is here."}` : "Opening."}</p>
      <div className="desk-chat">
        <div>
          <ul className="talks">
            {shown.map((t) => (
              <li key={t.id}>
                <button type="button" aria-pressed={t.id === id} data-waiting={t.waiting || undefined} onClick={() => open(t.id)}>
                  <strong>{t.name}</strong>
                  <em>{t.waiting ? "Waiting" : STATUS[t.status]}</em>
                  <span>{t.last}</span>
                </button>
              </li>
            ))}
          </ul>
          {list && !shown.length && <p>No open conversations.</p>}
          <label className="consent">
            <input type="checkbox" checked={old} onChange={(e) => setOld(e.target.checked)} />
            <span>Show closed ones</span>
          </label>
        </div>
        {talk ? (
          <section aria-labelledby="talk-t">
            <h2 id="talk-t">{talk.name}</h2>
            <ChatLines key={id} lines={lines} own="team" them={talk.name} />
            <ChatBox
              key={`box-${id}`}
              label={`Answer ${talk.name}`}
              send={async (body) => {
                const r = await ask<{ said: string }>("/api/chat/desk", { id, body });
                if (r?.said !== "ok") return r ? "This member has deleted the conversation." : "That was not sent. Please try again.";
                await look();
                return null;
              }}
            />
            <div className="home-actions">
              {talk.status !== "closed" && (
                <button type="button" className="btn btn-member" onClick={() => void mark("closed")}>
                  Close the conversation
                </button>
              )}
              <button type="button" className="btn btn-member" onClick={() => void mark(talk.status === "open" ? "team" : "open")}>
                {talk.status === "open" ? "Pass to a founder" : talk.status === "team" ? "Take back from the founders" : "Open again"}
              </button>
            </div>
            <p className="hint">No medical advice. Send medical questions to the IBD team or NHS 111, and emergencies to 999. The member sees your first name.</p>
          </section>
        ) : (
          <p className="talk-none">Choose a conversation.</p>
        )}
      </div>
    </>
  );
}
