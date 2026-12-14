import { memo } from "react";
import cn from "@/lib/utils";
import { SUBJECT_DATA } from "@/config/constants/common";
import { CHAT_SUGGESTIONS } from "@/config/constants/chat";

const { firstName } = SUBJECT_DATA.name;

function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex h-full flex-col justify-end gap-5">
      <div>
        <p className="text-accent font-mono text-xs tracking-widest">
          HI THERE
        </p>
        <p className="text-primary-text mt-2 text-lg leading-snug font-semibold">
          I&apos;m {firstName}&apos;s AI assistant.
        </p>
        <p className="text-muted mt-1.5 text-sm leading-relaxed">
          Ask me about his projects, experience, skills or availability.
        </p>
      </div>

      <ul aria-label="Suggested questions" className="flex flex-col gap-2">
        {CHAT_SUGGESTIONS.map((suggestion) => (
          <li key={suggestion}>
            <button
              type="button"
              onClick={() => onPick(suggestion)}
              className={cn(
                "border-brand/30 bg-brand/5 text-primary-text w-full border px-3 py-2.5 text-left text-sm",
                "hover:border-accent/60 hover:bg-brand/10 hover:text-accent transition-colors",
                "focus-visible:ring-accent focus-visible:ring-2 focus-visible:outline-hidden",
              )}
            >
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default memo(EmptyState);
