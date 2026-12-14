import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiMessageSquare } from "react-icons/fi";
import cn from "@/lib/utils";
import Button from "../ui/button";

// The panel (and its chat logic) only loads the first time someone opens it.
const ChatPanel = dynamic(() => import("./chatPanel"), { ssr: false });

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const close = useCallback(() => setIsOpen(false), []);

  const open = () => {
    setHasOpened(true);
    setIsOpen(true);
  };

  // Return focus to the launcher when the panel closes.
  useEffect(() => {
    if (wasOpen.current && !isOpen) launcherRef.current?.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  return (
    <>
      <Button
        ref={launcherRef}
        type="button"
        onClick={open}
        aria-label="Open AI assistant"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        // Visually hidden while the panel is open, so keep it out of tab order too.
        tabIndex={isOpen ? -1 : 0}
        aria-controls="chat-assistant-panel"
        className={cn(
          "shadow-primary bg-surface/50! fixed right-5 bottom-5 z-50 gap-2 shadow-xl/30 backdrop-blur-sm md:right-8 md:bottom-8",
          isOpen && "pointer-events-none opacity-0",
        )}
      >
        <span className="relative flex">
          <FiMessageSquare className="size-5" aria-hidden="true" />
          <span
            aria-hidden="true"
            className="bg-accent absolute -top-1 -right-1 size-2 rounded-full"
          />
        </span>
        <span className="hidden font-mono text-xs tracking-widest uppercase sm:inline">
          Ask AI
        </span>
      </Button>

      {hasOpened && <ChatPanel isOpen={isOpen} onClose={close} />}
    </>
  );
}
