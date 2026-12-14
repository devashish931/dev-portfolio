import { memo, useEffect, useRef } from "react";
import type { ChatMessage } from "@/hooks/useChat";
import { useStickToBottom } from "@/hooks/useStickToBottom";
import ChatError from "./chatError";
import EmptyState from "./emptyState";
import MessageBubble from "./messageBubble";
import ThinkingIndicator from "./thinkingIndicator";

interface ChatMessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  error: string | null;
  onRetry: () => void;
  onPickSuggestion: (text: string) => void;
}

function ChatMessageList({
  messages,
  isStreaming,
  error,
  onRetry,
  onPickSuggestion,
}: ChatMessageListProps) {
  const { ref, onScroll, pin } = useStickToBottom<HTMLDivElement>();

  const lastMessage = messages[messages.length - 1];
  const isThinking =
    isStreaming && lastMessage?.role === "assistant" && !lastMessage.content;

  const prevCount = useRef(messages.length);
  useEffect(() => {
    if (messages.length > prevCount.current) pin();
    prevCount.current = messages.length;
  }, [messages.length, pin]);

  return (
    <div
      ref={ref}
      onScroll={onScroll}
      role="log"
      aria-live="off"
      aria-label="Conversation"
      aria-busy={isStreaming}
      tabIndex={0}
      className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 py-4"
    >
      {messages.length === 0 ? (
        <EmptyState onPick={onPickSuggestion} />
      ) : (
        messages.map((message) =>
          message.role === "assistant" && !message.content ? null : (
            <MessageBubble key={message.id} message={message} />
          ),
        )
      )}

      {isThinking && <ThinkingIndicator />}
      {error && <ChatError message={error} onRetry={onRetry} />}
    </div>
  );
}

export default memo(ChatMessageList);
