import { memo } from "react";

interface LiveRegionProps {
  /** Text to announce. Screen readers read it whenever it changes. */
  message: string;
  politeness?: "polite" | "assertive";
}

/** Visually hidden region that announces `message` to screen readers. */
function LiveRegion({ message, politeness = "polite" }: LiveRegionProps) {
  return (
    <div aria-live={politeness} aria-atomic="true" className="sr-only">
      {message}
    </div>
  );
}

export default memo(LiveRegion);
