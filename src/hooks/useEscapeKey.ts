import { useEffect } from "react";
import { useEventCallback } from "./useEventCallback";

/** Calls `onEscape` when Escape is pressed anywhere on the page, while enabled. */
export function useEscapeKey(onEscape: () => void, enabled = true) {
  const handleEscape = useEventCallback(onEscape);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore Esc while an IME is composing; there it cancels the composition.
      if (event.key !== "Escape" || event.isComposing) return;
      event.preventDefault();
      handleEscape();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [enabled, handleEscape]);
}
