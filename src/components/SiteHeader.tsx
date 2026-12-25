"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { setEmergencyOff } from "@/lib/emergency";
import { MENU, outsideOnly } from "@/lib/navigation";

const DESKTOP = "(min-width:1200px)"; // keep in step with the 1199px media query in site.css

export function SiteHeader() {
  const [menu, setMenu] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [compact, setCompact] = useState(false);
  const page = usePathname();
  const panel = useRef<HTMLElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  // The drawer is visibility:hidden until its class lands, so focus has to follow the render.
  const wasOpen = useRef(false);
  useEffect(() => {
    document.body.classList.toggle("no-scroll", drawer);
    if (drawer) close.current?.focus();
    else if (wasOpen.current && !window.matchMedia(DESKTOP).matches) burger.current?.focus();
    wasOpen.current = drawer;
  }, [drawer]);

  useEffect(() => {
    const desk = window.matchMedia(DESKTOP);
    const onDesk = () => desk.matches && setDrawer(false);
    const onClick = (e: MouseEvent) => {
      if (desk.matches && !(e.target as Element).closest(".menu")) setMenu(null);
    };
    // two thresholds, so the header never flickers around one
    const onScroll = () => setCompact((c) => (c ? window.scrollY >= 20 : window.scrollY > 80));
    desk.addEventListener("change", onDesk);
    document.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      desk.removeEventListener("change", onDesk);
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (drawer) setDrawer(false);
        else if (menu) {
          setMenu(null);
          panel.current?.querySelector<HTMLElement>(`[aria-controls="m-${menu}"]`)?.focus();
        }
      }
      if (e.key === "Tab" && drawer) {
        const f = [...panel.current!.querySelectorAll<HTMLElement>("a[href],button")].filter((el) => el.getClientRects().length);
        const [first, last] = [f[0], f[f.length - 1]];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer, menu]);

  // --top: the sticky header's height, which the journey and in-page links make room for
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = top.current!;
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty("--top", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the menu is the same file for everybody, so who is logged in is only known in the browser
  useEffect(() => {
    document.documentElement.toggleAttribute("data-in", document.cookie.includes("ibd-in=1"));
  }, [page]);

  const leave = () => {
    setMenu(null);
    setDrawer(false);
  };

  return (
    <>
      <div ref={top} className={`site-top${compact ? " is-compact" : ""}`}>
        <div className="urgent-bar" role="region" aria-label="Urgent help">
          <div className="wrap">
            <p>
              <strong>Urgent Help:</strong> Severe pain, fever or heavy bleeding? <Link href="/urgent-help">Seek urgent medical care.</Link>
            </p>
            <button
              className="banner-close em-dismiss"
              type="button"
              aria-label="Hide urgent help message"
              onClick={() => {
                setEmergencyOff(true);
                (window.matchMedia(DESKTOP).matches ? panel.current?.querySelector<HTMLElement>(".menu-btn") : burger.current)?.focus();
              }}
            >
              &times;
            </button>
          </div>
        </div>

        <header className="nav-wrap">
          <div className="wrap nav">
            <Link className="brand" href="/" aria-label="IBD Foundation, home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="brand-full" src="/brand/ibd-logo-lockup.svg" width={117} height={60} alt="" />
              <span className="brand-compact">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/ibd-logo-icon.svg" width={31} height={42} alt="" />
                <span className="brand-name">IBD Foundation</span>
              </span>
            </Link>

            <button ref={burger} className="burger" type="button" aria-label="Open menu" aria-expanded={drawer} aria-controls="primary-nav" onClick={() => setDrawer(true)}>
              <span className="burger-bars" aria-hidden="true" />
              <span>Menu</span>
            </button>

            <nav ref={panel} className={`nav-panel${drawer ? " is-open" : ""}`} id="primary-nav" aria-label="Main">
              <div className="drawer-top">
                <span className="drawer-title">Menu</span>
                <button ref={close} className="drawer-close" type="button" aria-label="Close menu" onClick={() => setDrawer(false)}>
                  &times;
                </button>
              </div>
              <div className="drawer-emergency">
                <Link className="drawer-urgent" href="/urgent-help" onClick={leave}>
                  <span>
                    <strong>Urgent Help:</strong> Severe pain, fever or heavy bleeding? Seek urgent medical care.
                  </span>
                </Link>
                <button
                  className="em-dismiss drawer-hide"
                  type="button"
                  aria-label="Hide urgent help message"
                  onClick={() => {
                    setEmergencyOff(true);
                    close.current?.focus();
                  }}
                >
                  &times;
                </button>
              </div>

              <ul className="menu">
                {MENU.map((m) => {
                  const here = m.groups.some((g) => g.links.some((l) => l.href === page));
                  return (
                    <li key={m.id} className={m.groups.length > 2 ? "menu-wide" : undefined}>
                      <button className={`menu-btn${here ? " is-here" : ""}`} type="button" aria-expanded={menu === m.id} aria-controls={`m-${m.id}`} onClick={() => setMenu(menu === m.id ? null : m.id)}>
                        {m.label}
                      </button>
                      <div className={`panel panel-${m.groups.length}`} id={`m-${m.id}`} hidden={menu !== m.id}>
                        {m.groups.map((g, i) => (
                          <div key={i} className="panel-group" role="group" aria-labelledby={g.title && `m-${m.id}-${i}`} aria-label={g.title ? undefined : m.label}>
                            {g.title && (
                              <p className="panel-h" id={`m-${m.id}-${i}`}>
                                {g.title}
                              </p>
                            )}
                            {g.links.map((l) => (
                              <Link key={l.href} className={outsideOnly(l)} href={l.href} aria-current={l.href === page ? "page" : undefined} onClick={leave}>
                                {l.label}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="actions">
                <div className="join-in">
                  <Link className="when-out" href="/join" onClick={leave}>
                    Become a member
                  </Link>
                  <Link className="when-out" href="/sign-in" prefetch={false} onClick={leave}>
                    Log in
                  </Link>
                  <Link className="when-in" href="/members" prefetch={false} onClick={leave}>
                    My account
                  </Link>
                </div>
                <Link className="btn btn-donate" href="/donate" onClick={leave}>
                  <svg className="heart" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="currentColor" d="M12 21s-8-4.9-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.1-8 11-8 11z" />
                  </svg>
                  Donate
                </Link>
              </div>
            </nav>
          </div>
        </header>
      </div>
      <div className="scrim" hidden={!drawer} onClick={() => setDrawer(false)} />
    </>
  );
}
