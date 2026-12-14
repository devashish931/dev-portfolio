import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_MAX_INPUT } from "@/config/constants/chat";
import { sendAIQuery } from "@/lib/api";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

export type ChatStatus = "idle" | "streaming" | "error";

let idCounter = 0;

const createId = () =>
  `${Date.now().toString(36)}-${(idCounter++).toString(36)}`;

const errorMessageFor = (status?: number) => {
  if (status === 429) {
    return "You've sent a lot of messages. Please wait a bit and try again.";
  }

  return "Something went wrong. Please try again.";
};

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  // Latest successfully completed Gemini interaction.
  const interactionIdRef = useRef<string | null>(null);

  const messagesRef = useRef<ChatMessage[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    return () => {
      requestIdRef.current++;
      abortRef.current?.abort();
    };
  }, []);

  const run = useCallback(
    async (
      history: ChatMessage[],
      content: string,
      previousInteractionId: string | null,
    ) => {
      const requestId = ++requestIdRef.current;
      const assistantId = createId();
      const controller = new AbortController();

      abortRef.current = controller;

      const isCurrentRequest = () =>
        requestIdRef.current === requestId && !controller.signal.aborted;

      const nextMessages = [
        ...history,
        { id: assistantId, role: "assistant" as const, content: "" },
      ];

      messagesRef.current = nextMessages;
      setMessages(nextMessages);
      setStatus("streaming");
      setError(null);

      let pending = "";
      let frame: number | null = null;

      const flush = () => {
        if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }

        if (!pending || !isCurrentRequest()) return;

        const text = pending;
        pending = "";

        setMessages((prev) => {
          const next = prev.map((message) =>
            message.id === assistantId
              ? { ...message, content: message.content + text }
              : message,
          );

          messagesRef.current = next;
          return next;
        });
      };

      let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;

      try {
        const response = await sendAIQuery(
          JSON.stringify({
            message: content,
            previousInteractionId,
          }),
          controller.signal,
        );

        if (!isCurrentRequest()) return;

        if (!response.ok || !response.body) {
          throw Object.assign(new Error("Chat request failed"), {
            status: response.status,
          });
        }

        // Backend forwards the new Gemini interaction ID in this header.
        const nextInteractionId = response.headers.get("X-Interaction-ID");

        reader = response.body.getReader();

        const decoder = new TextDecoder();

        while (true) {
          console.log("while loop");

          const { done, value } = await reader.read();
          console.log("response", { done, value });

          if (done) break;
          if (!isCurrentRequest()) return;

          pending += decoder.decode(value, { stream: true });

          if (pending && frame === null) {
            frame = requestAnimationFrame(() => {
              frame = null;
              flush();
            });
          }
        }

        if (!isCurrentRequest()) return;

        pending += decoder.decode();
        flush();

        // Commit the interaction ID only after successful completion.
        interactionIdRef.current = nextInteractionId;

        setStatus("idle");
      } catch (err) {
        console.log("error", err);

        if (!isCurrentRequest()) return;

        // Preserve any response text received before the failure.
        flush();

        const nextMessages = messagesRef.current.filter(
          (message) => !(message.id === assistantId && !message.content),
        );

        messagesRef.current = nextMessages;
        setMessages(nextMessages);

        setError(errorMessageFor((err as { status?: number })?.status));
        setStatus("error");
      } finally {
        if (frame !== null) {
          cancelAnimationFrame(frame);
        }
        reader?.releaseLock();

        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [],
  );

  const send = useCallback(
    (text: string) => {
      const content = text.trim().slice(0, CHAT_MAX_INPUT);

      if (!content || abortRef.current) return;

      const history = [
        ...messagesRef.current,
        { id: createId(), role: "user" as const, content },
      ];

      run(history, content, interactionIdRef.current);
    },
    [run],
  );

  const retry = useCallback(() => {
    if (abortRef.current) return;

    const history = [...messagesRef.current];

    // Remove the previous assistant response, including partial content.
    while (history.length && history[history.length - 1]?.role !== "user") {
      history.pop();
    }

    const lastUserMessage = history[history.length - 1];

    if (!lastUserMessage) return;

    run(history, lastUserMessage.content, interactionIdRef.current);
  }, [run]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    // Invalidate the previous request before clearing state.
    requestIdRef.current++;

    abortRef.current?.abort();
    abortRef.current = null;

    messagesRef.current = [];
    interactionIdRef.current = null;

    setMessages([]);
    setError(null);
    setStatus("idle");
  }, []);

  return {
    messages,
    status,
    error,
    send,
    retry,
    stop,
    reset,
  };
}
