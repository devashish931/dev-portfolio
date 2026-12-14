import { memo } from "react";
function ThinkingIndicator() {
  return (
    <div className="flex justify-start">
      <div
        className="border-brand/25 bg-elevated/70 flex items-center gap-1 border px-4 py-3.5"
        role="status"
      >
        <span className="sr-only">Assistant is typing</span>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            aria-hidden="true"
            style={{ animationDelay: `${delay}ms` }}
            className="bg-brand size-1.5 animate-bounce rounded-full motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}

export default memo(ThinkingIndicator);
