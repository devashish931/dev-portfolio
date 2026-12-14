import { useEffect, useRef } from "react";
import cn from "@/lib/utils";
import { useChat } from "@/hooks/useChat";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useEventCallback } from "@/hooks/useEventCallback";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { SUBJECT_DATA } from "@/config/constants/common";
import LiveRegion from "@/components/ui/liveRegion";
import ChatHeader from "./chatHeader";
import ChatComposer from "./chatComposer";
import ChatMessageList from "./chatMessageList";

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const { firstName } = SUBJECT_DATA.name;
const TITLE_ID = "chat-assistant-title";

export default function ChatPanel({ isOpen, onClose }: ChatPanelProps) {
  const { messages, status, error, send, retry, stop, reset } = useChat();

  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const isMobile = useMediaQuery(undefined, "md");
  const isStreaming = status === "streaming";

  useEscapeKey(onClose, isOpen);
  useFocusTrap(panelRef, isOpen && isMobile);
  useBodyScrollLock(isOpen);

  // Hide from keyboard and screen readers while closed. On open, focus the
  // input on desktop; on mobile focus the panel so the keyboard doesn't pop up.
  useEffect(() => {
    if (panelRef.current) panelRef.current.inert = !isOpen;
    if (!isOpen) return;
    if (isMobile) panelRef.current?.focus();
    else inputRef.current?.focus();
  }, [isOpen]);

  // Buttons like Stop, Reset, Try again and the suggestions disappear once
  // used; move focus somewhere sensible instead of losing it to <body>.
  const restoreFocus = () =>
    requestAnimationFrame(() => {
      if (isMobile) panelRef.current?.focus();
      else inputRef.current?.focus();
    });

  // Stable identities, so memoized children skip re-rendering.
  const handleSend = useEventCallback((text: string) => {
    if (!text.trim() || isStreaming) return;
    send(text);
    if (document.activeElement !== inputRef.current) restoreFocus();
  });

  const handleStop = useEventCallback(() => {
    stop();
    restoreFocus();
  });

  const handleReset = useEventCallback(() => {
    reset();
    restoreFocus();
  });

  const handleRetry = useEventCallback(() => {
    retry();
    restoreFocus();
  });

  // Screen readers get the finished reply once, not every streamed chunk.
  // While streaming this stays "", so the live region doesn't re-render.
  const lastMessage = messages[messages.length - 1];
  const finishedReply =
    !isStreaming && lastMessage?.role === "assistant" && lastMessage.content
      ? `${firstName}'s assistant said: ${lastMessage.content}`
      : "";

  return (
    <div
      ref={panelRef}
      id="chat-assistant-panel"
      role="dialog"
      aria-modal={isMobile && isOpen}
      aria-labelledby={TITLE_ID}
      tabIndex={-1}
      className={cn(
        "fixed z-70 flex flex-col overflow-hidden outline-hidden",
        "border-brand/40 bg-background/95 border shadow-2xl backdrop-blur-xl",
        // Mobile: full screen. Desktop: floating panel bottom-right.
        "inset-0 md:inset-auto md:right-8 md:bottom-8 md:h-[min(640px,calc(100dvh-8rem))] md:w-[400px]",
        "origin-bottom-right transition-all duration-200 ease-out motion-reduce:transition-none",
        isOpen
          ? "visible translate-y-0 opacity-100"
          : "invisible translate-y-4 opacity-0",
      )}
    >
      <ChatHeader
        titleId={TITLE_ID}
        isStreaming={isStreaming}
        canReset={messages.length > 0}
        onReset={handleReset}
        onClose={onClose}
      />

      <ChatMessageList
        messages={messages}
        isStreaming={isStreaming}
        error={error}
        onRetry={handleRetry}
        onPickSuggestion={handleSend}
      />

      <LiveRegion message={finishedReply} />

      <ChatComposer
        ref={inputRef}
        isStreaming={isStreaming}
        onSend={handleSend}
        onStop={handleStop}
        onNavigate={onClose}
      />
    </div>
  );
}
