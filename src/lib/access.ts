// The visitor's reading settings. They stay in this browser and are applied before the first paint.
export type Access = {
  text: 0 | 1 | 2 | 3;
  colours: "normal" | "contrast" | "dark";
  tint: "none" | "yellow" | "blue" | "green";
  font: boolean; spacing: boolean; links: boolean; still: boolean; ruler: boolean;
};
export const PLAIN: Access = { text: 0, colours: "normal", tint: "none", font: false, spacing: false, links: false, still: false, ruler: false };
export const SIZES = [1, 1.15, 1.3, 1.5];
const KEY = "ibd-access";

export const ACCESS_BOOT = `try{var a=JSON.parse(localStorage.getItem('${KEY}')||'{}'),h=document.documentElement;for(var k in a)if(a[k]&&a[k]!=='normal'&&a[k]!=='none')h.setAttribute('data-a-'+k,a[k]);}catch(e){}`;

/** Marks the page for a logged-in reader before it is painted. It only shows and hides links. */
export const LOGIN_BOOT = `if(document.cookie.includes('ibd-in=1'))document.documentElement.setAttribute('data-in','')`;

export function readAccess(): Access {
  try {
    return { ...PLAIN, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return PLAIN;
  }
}

export function applyAccess(a: Access) {
  const html = document.documentElement;
  for (const [k, v] of Object.entries(a)) {
    if (v && v !== "normal" && v !== "none") html.setAttribute(`data-a-${k}`, String(v));
    else html.removeAttribute(`data-a-${k}`);
  }
  window.dispatchEvent(new Event("ibd-motion"));
  window.dispatchEvent(new Event("resize"));
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* storage blocked: applies to this page only */
  }
}
