import { useSyncExternalStore } from "react";

const EVENTS = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
const OPTIONS = { capture: true, passive: true } as const;

let interacted = false;
let listening = false;
const listeners = new Set<() => void>();

function markInteracted() {
  interacted = true;
  for (const type of EVENTS)
    window.removeEventListener(type, markInteracted, OPTIONS);
  listeners.forEach((listener) => listener());
  listeners.clear();
}

function subscribe(listener: () => void) {
  if (interacted) return () => {};
  // A tap or key press before hydration (no listeners yet) still counts.
  if (navigator.userActivation?.hasBeenActive) {
    markInteracted();
    return () => {};
  }
  listeners.add(listener);
  if (!listening) {
    listening = true;
    for (const type of EVENTS)
      window.addEventListener(type, markInteracted, OPTIONS);
  }
  return () => listeners.delete(listener);
}

/**
 * True once the visitor first taps, clicks, scrolls or presses a key, then
 * for the rest of the visit. Gates work nobody needs until they engage
 * (the landing's live map, the feedback widget), keeping it out of the
 * page's first seconds on slow phones.
 */
export function useFirstInteraction(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => interacted,
    () => false,
  );
}
