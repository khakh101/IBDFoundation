"use client";
import { useEffect, useRef } from "react";

export function JourneyMount() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let handle: { destroy(): void } | null = null;
    let gone = false;
    const root = ref.current!.closest<HTMLElement>(".journey")!;
    import("@/journey").then(({ mountJourney }) => {
      if (!gone) handle = mountJourney(root);
    });
    return () => {
      gone = true;
      handle?.destroy();
    };
  }, []);
  return <span ref={ref} hidden />;
}
