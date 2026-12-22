// The visitor's cookie choice. Only two kinds exist here; add one only when the site really uses it.
export type Consent = { chat: boolean };
const KEY = "ibd-cookies";
export const CONSENT_EVENT = "ibd-cookies";
export const COOKIE_SETTINGS_EVENT = "ibd-cookie-settings";

export function readConsent(): Consent | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null");
    // ask again after six months
    return c && Date.now() - c.at < 183 * 864e5 ? { chat: !!c.chat } : null;
  } catch {
    return null;
  }
}

export function saveConsent(c: Consent) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...c, at: Date.now() }));
  } catch {
    /* storage blocked: applies to this page only */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: c }));
}
