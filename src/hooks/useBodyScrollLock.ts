import { useEffect } from "react";

/** Stops the page behind an overlay from scrolling while enabled. */
export function useBodyScrollLock(enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [enabled]);
}
