import { useEffect, useRef } from "react";
import { X, Send, Square, Trash2, Bot, Sparkles } from "lucide-react";
import { useStreamChat, type ChatMessage } from "../../hooks/useStreamChat";
import ReactMarkdown from "react-markdown";

// ── Message bubble ────────────────────────────────────────────────────────

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`
          w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-semibold mt-0.5
          ${isUser ? "bg-violet-600" : "bg-gray-700 dark:bg-gray-600"}
        `}
      >
        {isUser ? "Y" : <Bot size={14} />}
      </div>

      {/* Bubble */}
      <div
        className={`
          max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed
          ${
            isUser
              ? "bg-violet-600 text-white rounded-tr-sm"
              : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-sm"
          }
        `}
      >
        {msg.content === "" && msg.role === "assistant" ? (
          <span className="flex gap-1 items-center text-gray-400">
            <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:300ms]" />
          </span>
        ) : isUser ? (
          <p className="whitespace-pre-wrap">{msg.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 prose-table:text-xs">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Suggested prompts ─────────────────────────────────────────────────────

const SUGGESTIONS = [
  "What tasks are assigned to me?",
  "Show my project statuses",
  "What high priority tasks are open?",
  "Give me a dashboard summary",
];

// ── Panel ─────────────────────────────────────────────────────────────────

interface ChatPanelProps {
  onClose: () => void;
}

export default function ChatPanel({ onClose }: ChatPanelProps) {
  const { messages, input, setInput, isLoading, error, sendMessage, stop, clear } =
    useStreamChat();

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when messages update.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="fixed bottom-20 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] flex flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-violet-600 to-violet-700 text-white shrink-0">
        <Sparkles size={18} className="shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">AI Assistant</p>
          <p className="text-xs text-violet-200">Read-only · Role-aware</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={clear}
            className="p-1.5 rounded-lg hover:bg-violet-500 transition-colors"
            title="Clear conversation"
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-violet-500 transition-colors"
            title="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[420px]">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
              <Sparkles size={22} className="text-violet-600 dark:text-violet-400" />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              Ask me anything about your projects and tasks.
              <br />
              <span className="text-xs text-gray-400">Results respect your permissions.</span>
            </p>
            <div className="grid grid-cols-1 gap-2 w-full">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs text-left px-3 py-2 bg-gray-50 dark:bg-gray-800 hover:bg-violet-50 dark:hover:bg-violet-900/20 border border-gray-200 dark:border-gray-700 hover:border-violet-300 rounded-xl text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)
        )}

        {error && (
          <p className="text-xs text-red-500 text-center">{error}</p>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 dark:border-gray-800 p-3 shrink-0">
        <div className="flex gap-2 items-end bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-violet-500 focus-within:border-violet-500 transition-all">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your data… (Enter to send)"
            rows={1}
            className="flex-1 bg-transparent text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 resize-none focus:outline-none min-h-[20px] max-h-[80px]"
            style={{ height: "auto" }}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 80)}px`;
            }}
          />
          {isLoading ? (
            <button
              onClick={stop}
              className="shrink-0 p-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
              title="Stop"
            >
              <Square size={13} />
            </button>
          ) : (
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              className="shrink-0 p-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-40 transition-colors"
              title="Send (Enter)"
            >
              <Send size={13} />
            </button>
          )}
        </div>
        <p className="text-[10px] text-gray-400 dark:text-gray-600 text-center mt-1.5">
          Read-only · Your role determines what data is visible
        </p>
      </div>
    </div>
  );
}
