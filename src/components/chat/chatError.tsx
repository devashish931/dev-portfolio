import { memo } from "react";
import { FiAlertCircle } from "react-icons/fi";

interface ChatErrorProps {
  message: string;
  onRetry: () => void;
}

function ChatError({ message, onRetry }: ChatErrorProps) {
  return (
    <div
      role="alert"
      className="border-danger/40 bg-danger/10 flex items-start gap-3 border p-3 text-sm"
    >
      <FiAlertCircle
        aria-hidden="true"
        className="text-danger mt-0.5 size-4 shrink-0"
      />
      <div className="flex-1">
        <p className="text-primary-text">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="text-accent mt-1 text-xs font-semibold underline-offset-4 hover:underline"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export default memo(ChatError);
