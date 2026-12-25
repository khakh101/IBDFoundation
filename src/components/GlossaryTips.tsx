"use client";
import { useEffect, useRef } from "react";

/** One small box that explains whichever highlighted word is hovered, focused or tapped. */
export function GlossaryTips() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current!;
    const off = new AbortController();
    const on = { signal: off.signal };
    let open: HTMLElement | null = null;
    let pinned = false;
    let timer = 0;
    const word = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>(".gl") : null);

    function hide() {
      clearTimeout(timer);
      open?.setAttribute("aria-expanded", "false");
      open?.removeAttribute("aria-describedby");
      open = null;
      pinned = false;
      box.hidden = true;
    }
    function show(el: HTMLElement) {
      clearTimeout(timer);
      if (open === el) return;
      hide();
      open = el;
      const name = document.createElement("strong");
      name.textContent = el.dataset.term!;
      box.replaceChildren(name, el.dataset.text!);
      box.hidden = false;
      el.setAttribute("aria-expanded", "true");
      el.setAttribute("aria-describedby", box.id);
      const r = el.getClientRects()[0];
      const w = box.offsetWidth;
      box.style.left = `${Math.max(10, Math.min(document.documentElement.clientWidth - w - 10, r.left + r.width / 2 - w / 2))}px`;
      const above = r.top - box.offsetHeight - 10;
      box.style.top = `${above > 8 ? above : r.bottom + 10}px`;
    }
    const later = () => {
      clearTimeout(timer);
      if (!pinned) timer = window.setTimeout(hide, 180);
    };

    document.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const el = word(e);
      if (el && !(pinned && open === el)) show(el);
      else if (box.contains(e.target as Node)) clearTimeout(timer);
      else if (open) later();
    }, on);
    document.addEventListener("focusin", (e) => {
      const el = word(e);
      if (el?.matches(":focus-visible")) show(el);
      else if (!el) hide();
    }, on);
    document.addEventListener("click", (e) => {
      const el = word(e);
      if (!el) {
        if (!box.contains(e.target as Node)) hide();
      } else if (pinned && open === el) hide();
      else {
        show(el);
        pinned = true;
      }
    }, on);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !box.hidden) hide();
      const el = word(e);
      if (el && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        el.click();
      }
    }, on);
    window.addEventListener("scroll", hide, { ...on, passive: true });
    return () => {
      hide();
      off.abort();
    };
  }, []);
  return <div ref={ref} id="gl-tip" className="gl-tip" role="tooltip" hidden />;
}
