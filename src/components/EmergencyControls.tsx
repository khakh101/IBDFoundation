"use client";
import { setEmergencyOff } from "@/lib/emergency";

export function HideEmergency() {
  return (
    <button
      className="em-dismiss"
      type="button"
      aria-label="Hide urgent help message"
      onClick={() => {
        setEmergencyOff(true);
        document.getElementById("showEmergency")?.focus();
      }}
    >
      &times;
    </button>
  );
}

export function ShowEmergency() {
  return (
    <button type="button" className="linklike" id="showEmergency" onClick={() => setEmergencyOff(false)}>
      Show urgent help message
    </button>
  );
}
