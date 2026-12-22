"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COOKIE_EVENT, hasRead, markRead } from "@/lib/consent";

export function Cookies() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    // whether they have read it before is only known in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(!hasRead());
    const show = () => {
      setOpen(true);
      requestAnimationFrame(() => box.current?.focus());
    };
    window.addEventListener(COOKIE_EVENT, show);
    return () => window.removeEventListener(COOKIE_EVENT, show);
  }, []);
  if (!open) return null;
  return (
    <section ref={box} className="cookies" aria-labelledby="cookies-t" tabIndex={-1}>
      <div>
        <h2 id="cookies-t">Only the cookies we need</h2>
        <p>
          They remember your settings and keep you logged in. No tracking, no adverts, nothing from other companies. <Link href="/privacy">Read more</Link>
        </p>
      </div>
      <div className="cookies-actions">
        <button
          type="button"
          className="btn j-go"
          onClick={() => {
            markRead();
            setOpen(false);
          }}
        >
          All right
        </button>
      </div>
    </section>
  );
}

export function CookieSettings() {
  return (
    <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event(COOKIE_EVENT))}>
      About cookies
    </button>
  );
}
