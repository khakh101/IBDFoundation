"use client";
import { useEffect, useRef, useState } from "react";

/** State that stays in this browser and is never sent anywhere. */
export function useStored<T>(key: string, start: T) {
  const [value, setValue] = useState(start);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const kept = localStorage.getItem(key);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (kept) setValue(JSON.parse(kept));
    } catch {
      /* storage blocked: it lasts as long as the page */
    }
    loaded.current = true;
  }, [key]);
  const save = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* as above */
    }
  };
  return [value, save] as const;
}
