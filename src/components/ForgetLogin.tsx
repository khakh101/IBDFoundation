"use client";
import { useEffect } from "react";

/** The log-in page is only drawn for people who are not logged in, so a leftover mark is wrong. */
export function ForgetLogin() {
  useEffect(() => {
    document.cookie = "ibd-in=; path=/; max-age=0";
    document.documentElement.removeAttribute("data-in");
  }, []);
  return null;
}
