import { useCallback, useEffect, useRef } from "react";

/**
 * Keeps a scrollable element pinned to the bottom as content grows, unless the
 * user has scrolled up to read. Re-checks after every render of the component
 * that uses it, so put it in the component that renders the growing content.
 */
export function useStickToBottom<T extends HTMLElement>(threshold = 48) {
  const ref = useRef<T>(null);
  const isPinned = useRef(true);

  const onScroll = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    isPinned.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
  }, [threshold]);

  /** Pin to the bottom again, e.g. after the user sends a message. */
  const pin = useCallback(() => {
    isPinned.current = true;
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (el && isPinned.current) el.scrollTop = el.scrollHeight;
  });

  return { ref, onScroll, pin };
}
