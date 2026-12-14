import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Returns a function whose identity never changes but always calls the latest
 * `fn`. Use it for handlers passed to memoized children, so they don't
 * re-render just because the parent created a new function.
 *
 * Don't call the returned function during render; it's for events and effects.
 */
export function useEventCallback<Args extends unknown[], Return>(
  fn: (...args: Args) => Return,
): (...args: Args) => Return {
  const fnRef = useRef(fn);

  useIsomorphicLayoutEffect(() => {
    fnRef.current = fn;
  });

  return useCallback((...args: Args) => fnRef.current(...args), []);
}
