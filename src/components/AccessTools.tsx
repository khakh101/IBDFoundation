"use client";
// Reading tools: our own, so nothing about the visitor goes to another company.
import { useEffect, useRef, useState } from "react";
import { applyAccess, PLAIN, readAccess, SIZES, type Access } from "@/lib/access";

const COLOURS = [["normal", "Normal"], ["contrast", "High contrast"], ["dark", "Dark"]] as const;
const TINTS = [["none", "None"], ["yellow", "Yellow"], ["blue", "Blue"], ["green", "Green"]] as const;
const SWITCHES = [
  ["font", "Easier letters"],
  ["spacing", "More space between lines"],
  ["links", "Highlight links"],
  ["still", "Stop movement"],
  ["ruler", "Reading ruler"],
] as const;

export function AccessTools() {
  const [open, setOpen] = useState(false);
  const [a, setA] = useState<Access>(PLAIN);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // what this browser remembers is only known once the page runs in it
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setA(readAccess()), []);
  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);

  const set = (change: Partial<Access>) => {
    const next = { ...a, ...change };
    setA(next);
    applyAccess(next);
  };
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <>
      {a.ruler && <Ruler />}
      <div className="tint" aria-hidden="true" />
      <div className="access">
        <button ref={button} type="button" className="access-btn" aria-expanded={open} aria-controls="access-panel" onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
            <circle cx="12" cy="4.2" r="2.2" fill="currentColor" />
            <path d="M4 8.500l5.5 1.300v3.700L7.5 21M20 8.500l-5.5 1.300v3.700l2 7.500M9.5 13.500h5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Accessibility</span>
        </button>
        {open && (
          <div ref={panel} id="access-panel" className="access-panel" role="dialog" aria-labelledby="access-t" tabIndex={-1} onKeyDown={(e) => e.key === "Escape" && close()}>
            <div className="access-top">
              <h2 id="access-t">Make this site easier to use</h2>
              <button type="button" className="ask-close" aria-label="Close accessibility tools" onClick={close}>
                &times;
              </button>
            </div>
            <div className="access-size" role="group" aria-label="Text size">
              <span>Text size</span>
              <button type="button" aria-label="Smaller text" disabled={a.text === 0} onClick={() => set({ text: (a.text - 1) as Access["text"] })}>
                A&minus;
              </button>
              <output>{Math.round(SIZES[a.text] * 100)}%</output>
              <button type="button" aria-label="Larger text" disabled={a.text === 3} onClick={() => set({ text: (a.text + 1) as Access["text"] })}>
                A+
              </button>
            </div>
            <Choice legend="Colours" name="a-colours" options={COLOURS} value={a.colours} onPick={(colours) => set({ colours })} />
            <Choice legend="Tint over the page" name="a-tint" options={TINTS} value={a.tint} onPick={(tint) => set({ tint })} />
            <ReadAloud />
            <ul>
              {SWITCHES.map(([k, label]) => (
                <li key={k}>
                  <label>
                    <input type="checkbox" role="switch" checked={a[k]} onChange={(e) => set({ [k]: e.target.checked })} />
                    {label}
                  </label>
                </li>
              ))}
            </ul>
            <button type="button" className="linklike" onClick={() => set(PLAIN)}>
              Back to normal
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function Choice<T extends string>({ legend, name, options, value, onPick }: { legend: string; name: string; options: readonly (readonly [T, string])[]; value: T; onPick: (v: T) => void }) {
  return (
    <fieldset className="access-pick">
      <legend>{legend}</legend>
      {options.map(([v, label]) => (
        <label key={v}>
          <input type="radio" name={name} checked={value === v} onChange={() => onPick(v)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** A clear band that follows the pointer, with the rest of the page dimmed. */
function Ruler() {
  const band = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => band.current && (band.current.style.top = `${e.clientY - 34}px`);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
    };
  }, []);
  return <div ref={band} className="ruler" aria-hidden="true" />;
}

const READABLE = "h1,h2,h3,p,li,dt,dd,caption,th,td,summary";

function ReadAloud() {
  const [state, setState] = useState<"off" | "on" | "paused">("off");
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;

  function start() {
    const speech = window.speechSynthesis;
    const parts = [...document.querySelectorAll<HTMLElement>(`#main :is(${READABLE})`)].filter(
      (el) => el.getClientRects().length && !el.closest("form,[aria-hidden],nav") && !el.querySelector(READABLE) && el.innerText.trim(),
    );
    // begin with what is on the screen, not at the top of a long page
    let i = Math.max(0, parts.findIndex((el) => el.getBoundingClientRect().bottom > 130));
    let live = true;
    const clear = () => document.querySelector(".is-read")?.classList.remove("is-read");
    stop.current = () => {
      live = false;
      speech.cancel();
      clear();
      setState("off");
    };
    const next = () => {
      clear();
      if (!live) return;
      const el = parts[i++];
      if (!el) return stop.current();
      el.classList.add("is-read");
      el.scrollIntoView({ block: "center", behavior: "auto" });
      const words = new SpeechSynthesisUtterance(el.innerText);
      words.lang = "en-GB";
      words.rate = 0.95;
      words.onend = next;
      words.onerror = () => live && stop.current();
      speech.speak(words);
    };
    speech.cancel();
    setState("on");
    next();
  }

  return (
    <div className="access-read" role="group" aria-label="Read aloud">
      {state === "off" ? (
        <button type="button" onClick={start}>
          Read this page aloud
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              if (state === "on") window.speechSynthesis.pause();
              else window.speechSynthesis.resume();
              setState(state === "on" ? "paused" : "on");
            }}
          >
            {state === "on" ? "Pause" : "Go on"}
          </button>
          <button type="button" onClick={() => stop.current()}>
            Stop
          </button>
        </>
      )}
    </div>
  );
}
