import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Bot, Send, X } from "lucide-react";
import { answerLocal, botGreeting, botSuggestions, type BotLink } from "@/lib/bot-knowledge";
import { track } from "@/lib/analytics";

type Message = { role: "user" | "assistant"; text: string; links?: BotLink[] };

const MAX_INPUT = 500;
const REMOTE_TIMEOUT_MS = 12000;

async function askRemote(history: Message[]): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REMOTE_TIMEOUT_MS);
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: history.slice(-10).map((m) => ({ role: m.role, content: m.text })),
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { mode?: string; reply?: string };
    return data.mode === "llm" && data.reply ? data.reply : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function BotLinkItem({ link, onNavigate }: { link: BotLink; onNavigate: () => void }) {
  const className =
    "inline-block rounded-full border border-primary/30 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/5";
  if (/^https?:\/\//.test(link.to)) {
    return (
      <a href={link.to} target="_blank" rel="noreferrer" className={className}>
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.to} onClick={onNavigate} className={className}>
      {link.label}
    </Link>
  );
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: botGreeting }]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(raw: string) {
    const text = raw.trim().slice(0, MAX_INPUT);
    if (!text || busy) return;
    const next: Message[] = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    track("chat_message");
    const remote = await askRemote(next);
    const local = answerLocal(text);
    setMessages([
      ...next,
      remote
        ? { role: "assistant", text: remote, links: local.links ?? [] }
        : { role: "assistant", text: local.text, links: local.links ?? [] },
    ]);
    setBusy(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="PESPL assistant"
          className="fixed bottom-24 right-5 z-50 flex h-[min(70vh,540px)] w-[min(92vw,380px)] flex-col overflow-hidden border bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot size={20} />
              <div>
                <p className="text-sm font-semibold leading-tight">PESPL Assistant</p>
                <p className="text-xs opacity-80">Ask about STP models and sizing</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="p-1">
              <X size={20} />
            </button>
          </header>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-white p-4 text-sm" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] bg-primary px-3 py-2 text-primary-foreground"
                      : "max-w-[90%] bg-secondary px-3 py-2 text-foreground"
                  }
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.links.map((link) => (
                        <BotLinkItem key={link.to + link.label} link={link} onNavigate={() => setOpen(false)} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <div className="bg-secondary px-3 py-2 text-muted-foreground">Typing…</div>
              </div>
            )}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {botSuggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => void send(s)}
                    className="rounded-full border px-3 py-1 text-xs font-medium hover:border-primary hover:text-primary"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={onSubmit} className="flex gap-2 border-t bg-white p-3">
            <input
              ref={inputRef}
              value={input}
              maxLength={MAX_INPUT}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question"
              aria-label="Your question"
              className="min-w-0 flex-1 border border-input px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="bg-accent px-3 text-accent-foreground disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}
      <button
        onClick={() => {
          if (!open) track("chat_open");
          setOpen(!open);
        }}
        aria-label={open ? "Close PESPL assistant" : "Open PESPL assistant"}
        aria-expanded={open}
        className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[open=true]:hidden"
        data-open={open}
      >
        <Bot size={26} />
      </button>
    </>
  );
}
