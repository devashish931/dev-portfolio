import {
  forwardRef,
  memo,
  useImperativeHandle,
  useRef,
  useState,
  type SubmitEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { FiArrowUp, FiSquare } from "react-icons/fi";
import cn from "@/lib/utils";
import { SUBJECT_DATA } from "@/config/constants/common";
import { ROUTES } from "@/config/appConfig";
import { CHAT_MAX_INPUT } from "@/config/constants/chat";
import Button from "@/components/ui/button";

interface ChatComposerProps {
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  /** Called when the visitor follows the contact link, to close the panel. */
  onNavigate: () => void;
}

const { firstName } = SUBJECT_DATA.name;
const MAX_TEXTAREA_HEIGHT = 140;
const INPUT_ID = "chat-assistant-input";
const HINT_ID = "chat-assistant-hint";

/** Message input with send/stop. The forwarded ref points at the textarea. */
const ChatComposer = forwardRef<HTMLTextAreaElement, ChatComposerProps>(
  ({ isStreaming, onSend, onStop, onNavigate }, ref) => {
    const [input, setInput] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useImperativeHandle(ref, () => textareaRef.current as HTMLTextAreaElement);

    const resize = () => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
    };

    const submit = () => {
      if (!input.trim() || isStreaming) return;
      onSend(input);
      setInput("");
      requestAnimationFrame(resize);
    };

    const handleSubmit = (event: SubmitEvent) => {
      event.preventDefault();
      submit();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.nativeEvent.isComposing
      ) {
        event.preventDefault();
        submit();
      }
    };

    const remaining = CHAT_MAX_INPUT - input.length;

    return (
      <form
        onSubmit={handleSubmit}
        className="border-brand/30 bg-elevated/60 shrink-0 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="border-brand/40 bg-background/70 focus-within:border-accent flex items-end gap-2 border p-2 transition-colors">
          <label htmlFor={INPUT_ID} className="sr-only">
            Message
          </label>
          <textarea
            ref={textareaRef}
            id={INPUT_ID}
            rows={1}
            value={input}
            maxLength={CHAT_MAX_INPUT}
            onChange={(event) => {
              setInput(event.target.value);
              resize();
            }}
            onKeyDown={handleKeyDown}
            aria-describedby={HINT_ID}
            placeholder={`Ask about ${firstName}'s work…`}
            className="text-primary-text placeholder:text-primary-text/60 max-h-35 flex-1 resize-none bg-transparent px-1.5 py-1.5 text-base outline-hidden md:text-sm"
          />

          {isStreaming ? (
            <Button
              variant="bordered-accent"
              size="icon"
              disableHoverStyles
              aria-label="Stop generating"
              onClick={onStop}
              className="border-accent/30 size-9! shrink-0 p-0!"
            >
              <FiSquare className="size-3.5" />
            </Button>
          ) : (
            <Button
              variant="solid-accent"
              size="icon"
              disableHoverStyles
              type="submit"
              aria-label="Send message"
              disabled={!input.trim()}
              className="size-9! shrink-0 p-0!"
            >
              <FiArrowUp className="size-5" />
            </Button>
          )}
        </div>

        <div className="text-muted mt-2 flex items-center justify-between gap-3 px-0.5 text-[11px]">
          <p>
            AI answers can be wrong.{" "}
            <Link
              href={ROUTES.CONTACT}
              onClick={onNavigate}
              className="text-primary-text hover:text-accent underline underline-offset-2"
            >
              Contact {firstName}
            </Link>{" "}
            for anything important.
          </p>
          {remaining <= 100 && (
            <span
              aria-hidden="true"
              className={cn(
                "shrink-0 font-mono",
                remaining <= 20 && "text-danger",
              )}
            >
              {remaining}
            </span>
          )}
        </div>

        <p id={HINT_ID} className="sr-only">
          Press Enter to send, Shift and Enter for a new line. Press Escape to
          close the assistant.
          {remaining <= 100 && ` ${remaining} characters left.`}
        </p>
      </form>
    );
  },
);

ChatComposer.displayName = "ChatComposer";

export default memo(ChatComposer);
