import cn from "@/lib/utils";
import { RefObject, useEffect, useState } from "react";
import { FiChevronDown } from "react-icons/fi";

interface ScrollIndicatorProps {
  /** Element to scroll past when clicked. */
  containerRef: RefObject<HTMLElement | null>;
  /** Element at the top of the container; the indicator hides once it leaves the viewport. */
  sentinelRef: RefObject<HTMLElement | null>;
}

export const ScrollIndicator = ({
  containerRef,
  sentinelRef,
}: ScrollIndicatorProps) => {
  const [scrollIndicatorVisible, setScrollIndicatorVisible] = useState(true);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setScrollIndicatorVisible(entry.isIntersecting);
      },
      { threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinelRef]);

  const scrollDown = () => {
    const container = containerRef.current;
    if (!container) return;

    window.scroll({
      top: Math.min(container.clientHeight, window.innerHeight) - 64,
      behavior: "smooth",
    });
  };

  return (
    <span
      aria-hidden={true}
      onClick={scrollDown}
      className={cn(
        "fixed bottom-4 left-[50%] z-50 hidden translate-x-[-50%] cursor-pointer transition-opacity duration-300 ease-in-out lg:block xl:absolute xl:-bottom-8",
        scrollIndicatorVisible
          ? "opacity-100"
          : "pointer-events-none opacity-0",
      )}
    >
      <span className="flex h-12 animate-bounce flex-col items-center justify-center">
        <span className="text-brand/40 text-sm font-bold">Scroll</span>
        <FiChevronDown className="-mt-1 h-6 w-6 animate-[color-switch_0.8s_linear_infinite]" />
        <FiChevronDown className="-mt-3.5 h-6 w-6 animate-[color-switch_0.8s_linear_infinite_reverse]" />
      </span>
    </span>
  );
};
