/**
 * Lightweight streaming chat hook.
 *
 * Sends messages to POST /api/chat/query and reads the plain-text stream
 * that the backend pipes back via pipeTextStreamToResponse.
 *
 * No dependency on the @ai-sdk/react useChat hook — avoids the v6 protocol
 * complexity while giving the same user experience.
 */

import { useState, useCallback, useRef } from "react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function useStreamChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setError(null);
      setInput("");

      // Append user message immediately.
      const userMsg: ChatMessage = { id: uid(), role: "user", content: trimmed };
      const next = [...messages, userMsg];
      setMessages(next);

      // Placeholder for the streaming assistant response.
      const assistantId = uid();
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "" },
      ]);

      setIsLoading(true);
      abortRef.current = new AbortController();

      try {
        const token = localStorage.getItem("token");
        const response = await fetch(`${BASE_URL}/api/chat/query`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            // Send the conversation history in ModelMessage format.
            messages: next.map((m) => ({ role: m.role, content: m.content })),
          }),
          signal: abortRef.current.signal,
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(
            (data as { error?: string }).error ?? `Server error ${response.status}`
          );
        }

        if (!response.body) throw new Error("No response body.");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          // Update the assistant placeholder with accumulated content.
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: accumulated } : m
            )
          );
        }

        // If the stream completed but produced no text, surface a generic error.
        if (accumulated.trim() === "") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      "⚠️ No response received. The AI service may be unavailable or misconfigured.",
                  }
                : m
            )
          );
        }
      } catch (err: unknown) {
        if ((err as Error).name === "AbortError") return; // user stopped
        const msg = err instanceof Error ? err.message : "An error occurred.";
        setError(msg);
        // Replace the empty placeholder with the error message.
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: `⚠️ ${msg}` }
              : m
          )
        );
      } finally {
        setIsLoading(false);
        abortRef.current = null;
      }
    },
    [messages, isLoading]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clear = useCallback(() => {
    setMessages([]);
    setError(null);
    setInput("");
  }, []);

  return { messages, input, setInput, isLoading, error, sendMessage, stop, clear };
}
