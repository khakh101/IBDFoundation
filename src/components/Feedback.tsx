"use client";
// Slides in on the right towards the end of a page and asks whether it was useful.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { sendForm, type FormResult } from "@/lib/send-form";

const QUIET = /^\/(sign-in|members|staff|urgent-help)(\/|$)/;
const SLIDERS = [
  { name: "length", label: "Length", marks: ["Too short", "Just right", "Too long"] },
  { name: "clarity", label: "Easy to understand", marks: ["Very hard", "In between", "Very easy"] },
  { name: "answered", label: "Answered my question", marks: ["Not at all", "Partly", "Completely"] },
] as const;
const FAILED: Partial<Record<FormResult, string>> = {
  limited: "That is a lot of forms in a short time. Please try again in an hour.",
  not_configured: "This form is not open yet.",
  error: "That did not work. Please try again.",
};
const key = (page: string) => `ibd-asked:${page}`;

export function Feedback() {
  const page = usePathname();
  // starting again on every page
  return QUIET.test(page) ? null : <Ask key={page} page={page} />;
}

function Ask({ page }: { page: string }) {
  const [open, setOpen] = useState(false);
  const [useful, setUseful] = useState<boolean | null>(null);
  const [state, setState] = useState<"idle" | "sending" | FormResult>("idle");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(key(page))) return;
    } catch {
      /* private browsing: ask anyway */
    }
    const main = document.getElementById("main")!;
    const check = () => {
      const r = main.getBoundingClientRect();
      // the reader has scrolled, and the end of the text is less than a screen away
      if (window.scrollY > 200 && r.bottom < window.innerHeight * 1.9) {
        setOpen(true);
        window.removeEventListener("scroll", check);
      }
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [page]);

  const remember = () => {
    try {
      sessionStorage.setItem(key(page), "1");
    } catch {
      /* it will ask again next time */
    }
  };
  if (!open) return null;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const result = await sendForm("/api/feedback", {
      page, useful, comment: f.get("comment"), website: f.get("website"),
      ...Object.fromEntries(SLIDERS.map((s) => [s.name, Number(f.get(s.name))])),
    });
    setState(result);
    if (result === "ok") remember();
  }

  return (
    <section className="ask" aria-labelledby="ask-t" data-step={useful === null ? "ask" : "more"} onKeyDown={(e) => e.key === "Escape" && (remember(), setOpen(false))}>
      <button type="button" className="ask-close" aria-label="Close this question" onClick={() => (remember(), setOpen(false))}>
        &times;
      </button>
      <h2 id="ask-t">{state === "ok" ? "Thank you" : "Was this page useful?"}</h2>
      {state === "ok" ? (
        <p role="status">Someone from our team will read this.</p>
      ) : (
        <form onSubmit={submit}>
          <div className="ask-yes" role="group" aria-labelledby="ask-t">
            <button type="button" className="btn btn-member" aria-pressed={useful === true} onClick={() => setUseful(true)}>
              Yes
            </button>
            <button type="button" className="btn btn-member" aria-pressed={useful === false} onClick={() => setUseful(false)}>
              No
            </button>
          </div>
          {useful !== null && (
            <>
              {SLIDERS.map((s) => (
                <label key={s.name}>
                  {s.label}
                  <input type="range" name={s.name} min={1} max={5} defaultValue={3} />
                  <small aria-hidden="true">
                    {s.marks.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </small>
                </label>
              ))}
              <label>
                Anything to add or correct?
                <textarea name="comment" rows={3} maxLength={2000} aria-describedby="ask-hint" />
              </label>
              <p id="ask-hint">This is anonymous and we cannot reply. Please leave out names and health details.</p>
              <div className="hp" aria-hidden="true">
                <input name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <button type="submit" className="btn j-go" disabled={state === "sending"}>
                Send
              </button>
              <p className="news-msg" role="status">
                {FAILED[state as FormResult]}
              </p>
            </>
          )}
        </form>
      )}
    </section>
  );
}
