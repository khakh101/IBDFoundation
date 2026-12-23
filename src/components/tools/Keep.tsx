"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { keepMine, saveMine } from "@/app/members/keep";
import { join, KEY as QUESTIONS, parse } from "@/journey/questions";
import { items, withItem, type Item, type Kept, type Kind, type Rows } from "@/lib/keep";

const KEY = "ibd-kept";
const some = (r: Rows) => items(r).length > 0;

/** They have seen the question and want to decide later. */
const LATER = "ibd-keep-later";
type OldDay = { on: string; stools: number; blood: boolean; pain: number; tired: number; note: string };

function readLocal(): Rows {
  const read = (key: string) => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null");
    } catch {
      return null;
    }
  };
  let rows: Rows = read(KEY) ?? {};
  const add = (kind: Kind, key: string, data: unknown) => {
    if (!(key in (rows[kind] ?? {}))) rows = withItem(rows, { kind, key, data });
  };
  // how the first version of the members' area kept them
  for (const d of (read("ibd-diary") ?? []) as OldDay[]) add("day", d.on, { visits: Array.from({ length: d.stools }, (_, i) => (d.blood && !i ? { blood: true } : {})), pain: d.pain, tired: d.tired, note: d.note });
  const pills = read("ibd-medicines"), questions = read(QUESTIONS);
  if (pills?.length) add("medicines", "", pills);
  if (questions?.length) add("questions", "", questions);
  return rows;
}
function writeLocal({ questions, ...rest }: Rows) {
  const put = (key: string, data: unknown) => (data ? localStorage.setItem(key, JSON.stringify(data)) : localStorage.removeItem(key));
  try {
    put(KEY, some(rest) && rest);
    put(QUESTIONS, questions?.[""]);
    put("ibd-diary", null);
    put("ibd-medicines", null);
  } catch {
    /* storage blocked: it lasts as long as the page */
  }
}

/** Notes that live in this browser until the member agrees to keep them in the account. */
export function useKeep(account: Kept) {
  const [on, setOn] = useState(account.on);
  const [rows, setRows] = useState<Rows>(account.on ? account.rows : {});
  const [local, setLocal] = useState<Rows>({});
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const unsaved = useRef<Item[]>([]);
  const now = useRef(rows);

  useEffect(() => {
    const kept = readLocal();
    // what this browser holds is only known here
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocal(kept);
    if (!account.on) {
      now.current = kept;
      setRows(kept);
    }
  }, [account.on]);

  const show = (next: Rows) => {
    now.current = next;
    setRows(next);
  };
  async function send(list: Item[]) {
    // the newest version of each item wins, also over one that failed before
    unsaved.current = [...unsaved.current.filter((u) => !list.some((i) => i.kind === u.kind && i.key === u.key)), ...list];
    const batch = unsaved.current;
    setState("busy");
    const ok = await saveMine(batch).catch(() => false);
    if (ok) unsaved.current = unsaved.current.filter((u) => !batch.includes(u));
    setState(ok ? "idle" : "failed");
    return ok;
  }
  return {
    on, state,
    /** notes in this browser that the account does not have */
    stray: on && some(local),
    get: <T,>(kind: Kind) => (rows[kind] ?? {}) as Record<string, T>,
    put(kind: Kind, key: string, data: unknown) {
      const next = withItem(now.current, { kind, key, data });
      show(next);
      if (on) void send([{ kind, key, data }]);
      else writeLocal(next);
    },
    again: () => void send([]),
    async turnOn() {
      setState("busy");
      if (!(await keepMine(true).catch(() => false)) || !(await send(items(now.current)))) return setState("failed");
      writeLocal({});
      setLocal({});
      setOn(true);
    },
    async turnOff() {
      setState("busy");
      if (!(await keepMine(false).catch(() => false))) return setState("failed");
      writeLocal(now.current);
      setState("idle");
      setOn(false);
    },
    async addStray(add: boolean) {
      if (add) {
        const fresh = items(local).flatMap((i) => {
          const has = now.current[i.kind]?.[i.key];
          // lists are joined; for the rest, what the account has stays
          if (i.kind === "questions" && has !== undefined) return [{ ...i, data: join(parse(has), parse(i.data)) }];
          return has === undefined ? [i] : Array.isArray(has) && Array.isArray(i.data) ? [{ ...i, data: [...new Set([...has, ...i.data])].slice(0, 50) }] : [];
        });
        if (!(await send(fresh))) return;
        show(fresh.reduce(withItem, now.current));
      }
      writeLocal({});
      setLocal({});
    },
  };
}
export type Keep = ReturnType<typeof useKeep>;

export function KeepBar({ keep, onlyAsk = false }: { keep: Keep; /** nothing to say once it is on */ onlyAsk?: boolean }) {
  const [later, setLater] = useState(false);
  const { on, state } = keep;
  useEffect(() => {
    // only this browser knows
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLater(!!localStorage.getItem(LATER));
  }, []);
  const decide = (wait: boolean) => {
    setLater(wait);
    try {
      if (wait) localStorage.setItem(LATER, "1");
      else localStorage.removeItem(LATER);
    } catch {
      /* it asks again next time */
    }
  };
  if (onlyAsk && on && !keep.stray) return null;

  if (!on && !later)
    return (
      <section className="keep keep-ask no-print" aria-labelledby="keep-t">
        <h2 id="keep-t">Save your history to your account?</h2>
        <p>Then you find it again whenever you log in, on any phone or computer. It covers your stool diary, weights, medicines and questions.</p>
        <ul>
          <li>Only you can see it on this site. Our team and volunteers cannot open it</li>
          <li>These are details about your health, so we save them only if you agree</li>
          <li>
            You can take them out again at any time. More in our <Link href="/privacy">Privacy Policy</Link>
          </li>
        </ul>
        <div className="home-actions">
          <button type="button" className="btn j-go" disabled={state === "busy"} onClick={() => void keep.turnOn()}>
            Yes, save my history
          </button>
          <button type="button" className="btn btn-member" onClick={() => decide(true)}>
            Not now
          </button>
        </div>
        <p role="status">{state === "failed" ? "That did not work. Nothing is lost: please try again." : state === "busy" ? "Saving…" : ""}</p>
      </section>
    );
  return (
    <div className="keep no-print" data-on={on || undefined}>
      <p role="status">
        {state === "failed" ? <strong>That did not reach your account. </strong> : on ? <strong>{state === "busy" ? "Saving… " : "Saved to your account. "}</strong> : <strong>Only in this browser so far. </strong>}
        {on ? "You have it on every device you log in on, and only you can see it here." : "You will not find it on another device."}
      </p>
      {state === "failed" && on ? (
        <button type="button" className="btn j-go" onClick={keep.again}>
          Try again
        </button>
      ) : on ? (
        !onlyAsk && (
          <button type="button" className="linklike" onClick={() => window.confirm("Take your diary, weights, medicines and questions out of your account? They stay in this browser only.") && void keep.turnOff()}>
            Remove from my account
          </button>
        )
      ) : (
        <button type="button" className="btn j-go" onClick={() => decide(false)}>
          Save to my account
        </button>
      )}
      {keep.stray && (
        <p className="keep-stray">
          This browser holds notes that are not in your account.{" "}
          <button type="button" className="linklike" onClick={() => void keep.addStray(true)}>
            They are mine, add them
          </button>{" "}
          <button type="button" className="linklike" onClick={() => window.confirm("Delete the notes in this browser?") && void keep.addStray(false)}>
            Delete them here
          </button>
        </p>
      )}
    </div>
  );
}

/** The same question on the account page, before anything has been noted. */
export function KeepHistory({ kept }: { kept: Kept }) {
  return <KeepBar keep={useKeep(kept)} onlyAsk />;
}
