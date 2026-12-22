"use client";
import { useEffect, useRef } from "react";
import { mountPassage } from "@/journey/passage";

export function PassageMount() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => mountPassage(ref.current!.closest<HTMLElement>("[data-passage]")!), []);
  return <span ref={ref} hidden />;
}
