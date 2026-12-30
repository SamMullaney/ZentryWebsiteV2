import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Send, X } from "lucide-react";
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

  // Keep the message list scrolled to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, isSending]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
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

  return (
    // `relative` anchors the two `absolute inset-0` layers below.
    <div
      className={cn(
        "fixed bottom-6 left-6 z-50 overflow-hidden",
        "border bg-card text-card-foreground shadow-lg",
        "transition-[width,height,border-radius] duration-300 ease-in-out",
        // EDIT HERE: closed/open size and shape.
        isOpen ? "w-80 h-[28rem] rounded-2xl" : "w-14 h-14 rounded-full",
      )}
    >
      {/* Launcher button. Stays mounted; fades out fast on open so it
          disappears before the box has grown much. */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open chat"
        aria-hidden={isOpen}
        tabIndex={isOpen ? -1 : 0}
        className={cn(
          "absolute inset-0 flex items-center justify-center rounded-full",
          "bg-gradient-to-br from-blue-600 to-cyan-500 text-white hover:opacity-90",
          "transition-opacity duration-150 ease-in-out",
          isOpen ? "opacity-0 pointer-events-none" : "opacity-100",
        )}
      >
        <span className="font-bold text-lg">Z</span>
      </button>

      {/* Panel content. Stays mounted; fades in after a delay so it
          appears once the box is already mostly grown, not while
          still small and clipped. */}
      <div
        aria-hidden={!isOpen}
        className={cn(
          "absolute inset-0 flex flex-col",
          "transition-opacity duration-200 ease-in-out",
          isOpen ? "opacity-100 delay-150" : "opacity-0 delay-0 pointer-events-none",
        )}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <span className="font-medium">Chat</span>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            tabIndex={isOpen ? 0 : -1}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Message list */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Ask about Zentry's AI automation services.
            </p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[85%] rounded-lg px-3 py-2 text-sm",
                m.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : "bg-muted text-foreground",
              )}
            >
              {renderMessageContent(m.content)}
            </div>
          ))}
          {isSending && (
            <div className="max-w-[85%] rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
              Typing...
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        {/* Input row */}
        <form onSubmit={sendMessage} className="flex items-center gap-2 border-t p-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1000}
            placeholder="Type a message..."
            disabled={isSending}
            tabIndex={isOpen ? 0 : -1}
            className="flex-1 rounded-md border bg-input-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send message"
            tabIndex={isOpen ? 0 : -1}
            className="rounded-md bg-primary p-2 text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
