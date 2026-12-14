import { memo } from "react";
import cn from "@/lib/utils";
import type { ChatMessage } from "@/hooks/useChat";
import ReactMarkdown from "react-markdown";

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] min-w-0 border px-3.5 py-2.5 text-sm leading-relaxed break-words",
          isUser
            ? "border-primary/50 bg-primary/20 text-primary-text"
            : "border-brand/25 bg-elevated/70 text-primary-text",
        )}
      >
        <span className="sr-only">{isUser ? "You: " : "Assistant: "}</span>
        <div
          className={cn(
            "prose prose-sm max-w-none",
            "prose-headings:font-semibold",
            "prose-headings:text-primary-text",
            "prose-p:text-primary-text",
            "prose-li:text-primary-text",
            "prose-strong:text-primary-text",
            "prose-code:text-primary-text",
            "prose-a:text-primary",
            "prose-pre:bg-black/30",
            "prose-pre:text-primary-text",
            "prose-table:border-collapse",
            isUser && "prose-invert",
          )}
        >
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

export default memo(MessageBubble);
