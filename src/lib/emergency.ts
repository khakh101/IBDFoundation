// The urgent help message appears in the banner, the mobile drawer and the footer. Closing one
// hides all three for this browser session; the footer link brings them back.
const KEY = "ibdEmergencyOff";

/** Runs in <head> before first paint, so a dismissed banner never flashes. */
export const EMERGENCY_BOOT = `try{if(sessionStorage.getItem('${KEY}'))document.documentElement.classList.add('emergency-off')}catch(e){}`;

export function setEmergencyOff(off: boolean) {
  document.documentElement.classList.toggle("emergency-off", off);
  try {
    if (off) sessionStorage.setItem(KEY, "1");
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage blocked: applies to this page only */
  }
}
