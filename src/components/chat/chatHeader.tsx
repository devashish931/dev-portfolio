import { memo } from "react";
import { FiRotateCcw, FiX } from "react-icons/fi";
import cn from "@/lib/utils";
import { SUBJECT_DATA } from "@/config/constants/common";
import Button from "@/components/ui/button";

interface ChatHeaderProps {
  titleId: string;
  isStreaming: boolean;
  canReset: boolean;
  onReset: () => void;
  onClose: () => void;
}

function ChatHeader({
  titleId,
  isStreaming,
  canReset,
  onReset,
  onClose,
}: ChatHeaderProps) {
  return (
    <header className="border-brand/30 bg-elevated/80 flex shrink-0 items-center gap-3 border-b px-4 py-3">
      <span
        aria-hidden="true"
        className="border-brand/80 text-brand flex size-9 shrink-0 items-center justify-center border-2 text-sm font-extrabold"
      >
        AI
      </span>

      <div className="min-w-0 flex-1">
        <h2
          id={titleId}
          className="text-primary-text truncate text-sm font-semibold"
        >
          Ask about {SUBJECT_DATA.name.firstName}
        </h2>
        <p className="text-muted flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              isStreaming ? "bg-accent animate-pulse" : "bg-success",
            )}
          />
          {isStreaming ? "Typing…" : "AI assistant"}
        </p>
      </div>
      <div>
        {canReset && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Start a new chat"
            onClick={onReset}
            className="text-muted! focus-visible:ring-accent p-2!"
          >
            <FiRotateCcw className="size-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close assistant"
          onClick={onClose}
          className="text-muted! focus-visible:ring-accent p-2!"
        >
          <FiX className="size-5" />
        </Button>
      </div>
    </header>
  );
}

export default memo(ChatHeader);
