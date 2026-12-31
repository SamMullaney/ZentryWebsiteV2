import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowUp, X } from "lucide-react";
import { cn } from "./ui/utils";

type Message = { role: "user" | "assistant"; content: string };

// The system prompt (api/chatbot/index.ts) instructs the model to
// reply with markdown-style links, e.g. "...contact us [here](/contact)".
// This turns those into real, client-side-routed <Link> elements
// instead of showing the raw "[here](/contact)" text.
const LINK_PATTERN = /\[([^\]]+)\]\((\/[^)]+)\)/g;

function renderMessageContent(content: string) {
  const parts: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of content.matchAll(LINK_PATTERN)) {
    const [full, text, href] = match;
    const index = match.index ?? 0;
    if (index > lastIndex) parts.push(content.slice(lastIndex, index));
    parts.push(
      <Link key={index} to={href} className="underline underline-offset-2 font-medium">
        {text}
      </Link>,
    );
    lastIndex = index + full.length;
  }
  if (lastIndex < content.length) parts.push(content.slice(lastIndex));

  return parts;
}

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the message list scrolled to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, isSending]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    setIsOpen(true);
    inputRef.current?.focus();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    const nextMessages = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setIsSending(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      // A non-JSON body means the server crashed before it could
      // respond properly (e.g. a misconfigured API key) - treat that
      // as a normal error instead of leaking the raw parse failure.
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        // Full detail goes to the browser console (F12 -> Console) so
        // it's inspectable even though the chat bubble stays short.
        console.error("Chatbot request failed:", { status: res.status, body: data });
        throw new Error(data?.error || `Request failed (HTTP ${res.status}).`);
      }
      setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
    } catch (err) {
      console.error("Chatbot send error:", err);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSending(false);
    }
  }

  function close() {
    setIsOpen(false);
    inputRef.current?.blur();
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm flex-col gap-3 sm:bottom-6"
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      {/* Only transform and opacity animate, so opening stays smooth. `invisible`
          also keeps the closed panel out of the tab order and screen readers. */}
      <section
        aria-label="Chat"
        className={cn(
          "flex h-[26rem] max-h-[calc(100dvh-10rem)] origin-bottom flex-col overflow-hidden rounded-3xl bg-card text-card-foreground",
          "shadow-[0_24px_60px_-16px_rgb(65_105_225/0.4),0_2px_8px_rgb(0_0_0/0.06)]",
          "transition-[transform,translate,scale,opacity,visibility] motion-reduce:transition-none",
          isOpen
            ? "pointer-events-auto visible duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
            : "invisible translate-y-12 scale-95 opacity-0 duration-200 ease-in",
        )}
      >
        <div className="flex items-center gap-3 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-lg font-bold text-white">
            Z
          </div>
          <div className="flex-1">
            <p className="font-semibold leading-tight">Zentry Assistant</p>
            <p className="text-xs text-muted-foreground">AI answers about our services</p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close chat"
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={scrollRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 pb-5 pt-1 text-sm">
          <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-3.5 py-2.5">
            Hi! What would you like to automate?
          </p>
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "w-fit max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 wrap-anywhere",
                "animate-in fade-in slide-in-from-bottom-3 duration-300 motion-reduce:animate-none",
                m.role === "user" ? "ml-auto rounded-br-md bg-[#4169e1] text-white" : "rounded-bl-md bg-muted",
              )}
            >
              {renderMessageContent(m.content)}
            </div>
          ))}
          {isSending && (
            <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-muted px-4 py-4">
              <span className="sr-only">Typing...</span>
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  style={{ animationDelay: `${delay}ms` }}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none"
                />
              ))}
            </div>
          )}
          {error && <p className="text-destructive">{error}</p>}
        </div>
      </section>

      {/* text-base on phones: iOS zooms the page when a smaller input is focused. */}
      <form
        onSubmit={sendMessage}
        className={cn(
          "pointer-events-auto mx-auto flex w-full items-center gap-2 rounded-full border border-white/80 bg-white/90 py-1 pl-4 pr-1 backdrop-blur-xl",
          "shadow-[0_6px_20px_-8px_rgb(65_105_225/0.4),0_1px_4px_rgb(0_0_0/0.08)] focus-within:ring-[3px] focus-within:ring-[#4169e1]/30",
          // Same lift as Card, also while typing.
          "transition-[box-shadow,translate] duration-250 hover:shadow-[0_16px_36px_-8px_rgb(65_105_225/0.6)] focus-within:shadow-[0_16px_36px_-8px_rgb(65_105_225/0.6)]",
          "motion-safe:hover:-translate-y-1 motion-safe:focus-within:-translate-y-1",
        )}
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          maxLength={1000}
          aria-label="Ask Zentry a question"
          placeholder="Ask Zentry anything..."
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
        />
        <button
          type="submit"
          disabled={isSending}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-60 motion-reduce:transition-none"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
