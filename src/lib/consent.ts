// The site uses only what it needs, so there is a notice and nothing to refuse. Should something optional
// ever be added, it has to ask here first.
const KEY = "ibd-cookies";
export const COOKIE_EVENT = "ibd-cookie-notice";

export function hasRead() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null");
    // shown again after six months
    return !!c && Date.now() - c.at < 183 * 864e5;
  } catch {
    return false;
  }
}
export function markRead() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now() }));
  } catch {
    /* storage blocked: it closes for this page only */
  }
}
