"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COOKIE_SETTINGS_EVENT, readConsent, saveConsent } from "@/lib/consent";

export function Cookies() {
  const [open, setOpen] = useState(false);
  const [choose, setChoose] = useState(false);
  const [chat, setChat] = useState(false);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    // whether they have chosen before is only known in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(!readConsent());
    const show = () => {
      setChat(!!readConsent()?.chat);
      setChoose(true);
      setOpen(true);
      requestAnimationFrame(() => box.current?.focus());
    };
    window.addEventListener(COOKIE_SETTINGS_EVENT, show);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, show);
  }, []);
  if (!open) return null;

  const save = (all: boolean) => {
    saveConsent({ chat: all });
    setOpen(false);
    setChoose(false);
  };
  return (
    <section ref={box} className="cookies" aria-labelledby="cookies-t" tabIndex={-1}>
      <div>
        <h2 id="cookies-t">Your cookie choice</h2>
        <p>
          We use only what the site needs to work: remembering your settings and keeping you logged in. We do not track you or show adverts. Live chat, when it is open, is run by another company and sets its own cookies, so we ask first. <Link href="/privacy">Read more</Link>
        </p>
        {choose && (
          <ul>
            <li>
              <label>
                <input type="checkbox" checked disabled /> Necessary <small>Always on</small>
              </label>
            </li>
            <li>
              <label>
                <input type="checkbox" checked={chat} onChange={(e) => setChat(e.target.checked)} /> Live chat <small>tawk.to</small>
              </label>
            </li>
          </ul>
        )}
      </div>
      <div className="cookies-actions">
        {choose ? (
          <button type="button" className="btn j-go" onClick={() => save(chat)}>
            Save my choice
          </button>
        ) : (
          <>
            <button type="button" className="btn j-go" onClick={() => save(true)}>
              Accept all
            </button>
            <button type="button" className="btn j-go" onClick={() => save(false)}>
              Necessary only
            </button>
            <button type="button" className="linklike" onClick={() => setChoose(true)}>
              Let me choose
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export function CookieSettings() {
  return (
    <button type="button" className="linklike" onClick={() => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT))}>
      Cookie choices
    </button>
  );
}
