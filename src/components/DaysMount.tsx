"use client";
import { useEffect, useRef } from "react";

/** Draws a [data-days] timeline as the page scrolls: --p fills the line, .on lights each week. */
export function DaysMount() {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const list = ref.current!.closest<HTMLElement>("[data-days]")!;
    const items = [...list.children].filter((el) => el !== ref.current);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const draw = () => {
      raf = 0;
      const box = list.getBoundingClientRect();
      const at = window.innerHeight * 0.62;
      const p = still.matches ? 1 : Math.max(0, Math.min(1, (at - box.top) / box.height));
      list.style.setProperty("--p", p.toFixed(4));
      items.forEach((el) => el.classList.toggle("on", still.matches || el.getBoundingClientRect().top < at + 10));
    };
    const ask = () => (raf ||= requestAnimationFrame(draw));
    list.classList.add("live");
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    still.addEventListener("change", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      still.removeEventListener("change", ask);
    };
  }, []);
  return <li ref={ref} hidden />;
}
