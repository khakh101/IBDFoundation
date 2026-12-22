/** Whether to hold still: the device asks for it, or the visitor chose it on this site. */
export function calmMotion() {
  const device = window.matchMedia("(prefers-reduced-motion: reduce)");
  return {
    get matches() {
      return device.matches || document.documentElement.hasAttribute("data-a-still");
    },
    onChange(fn: () => void, signal: AbortSignal) {
      device.addEventListener("change", fn, { signal });
      window.addEventListener("ibd-motion", fn, { signal });
    },
  };
}
