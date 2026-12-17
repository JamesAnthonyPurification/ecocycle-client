"use client";
import { useEffect, useRef, useState } from "react";
import { LuBot, LuSend, LuRotateCcw, LuTriangleAlert } from "react-icons/lu";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "model"; text: string };

const SUGGESTIONS = [
  "Which category do old phone chargers go in?",
  "How is plastic recycled?",
  "How do I request a pickup?",
  "Give me 5 tips to reduce kitchen waste",
];

const WELCOME: Msg = {
  role: "model",
  text: "Hi! I'm **EcoBot** 🌱 — ask me about waste categories, how recycling works, how to request a pickup, or tips to reduce waste.",
};

/** Tiny, safe markdown renderer (bold + bullet/numbered lists). */
function renderText(text: string) {
  const lines = text.split("\n");
  const out: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const inline = (s: string, k: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? <strong key={`${k}-${i}`}>{part.slice(2, -2)}</strong> : <span key={`${k}-${i}`}>{part.replace(/^\*\s|^#+\s/, "")}</span>
    );
  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    out.push(<Tag key={`l${out.length}`}>{list.items.map((it, i) => <li key={i}>{inline(it, `li${out.length}-${i}`)}</li>)}</Tag>);
    list = null;
  };
  lines.forEach((raw, idx) => {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)/);
    const num = line.match(/^\d+[.)]\s+(.*)/);
    if (bullet || num) {
      const ordered = Boolean(num);
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push((bullet || num)![1]);
    } else {
      flush();
      if (line) out.push(<p key={`p${idx}`}>{inline(line, `p${idx}`)}</p>);
    }
  });
  flush();
  return out;
}

export default function ChatPanel({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, error]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    if (content.length > 2000) return setError("Message is too long (max 2000 characters).");
    const next = [...messages, { role: "user" as const, text: content }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      // Send the conversation (without the static welcome) - last 20 turns
      const history = next.filter((m) => m !== WELCOME).slice(-20);
      const res = await api<{ data: { text: string } }>("/api/ai/chat", { method: "POST", auth: false, body: { messages: history } });
      setMessages((m) => [...m, { role: "model", text: res.data.text }]);
    } catch (e) {
      setError((e as Error).message || "The assistant could not answer. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function retry() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setMessages((m) => {
      const idx = m.lastIndexOf(lastUser);
      return m.slice(0, idx);
    });
    setTimeout(() => send(lastUser.text), 0);
  }

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={cn("chat", m.role === "user" ? "chat-end" : "chat-start")}>
            {m.role === "model" && (
              <div className="chat-image">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">
                  <LuBot />
                </div>
              </div>
            )}
            <div className={cn("chat-bubble chat-md text-sm leading-relaxed", m.role === "user" ? "chat-bubble-primary" : "bg-base-200 text-base-content")}>
              {m.role === "model" ? renderText(m.text) : m.text}
            </div>
          </div>
        ))}
        {messages.length === 1 && !loading && (
          <div className={cn("grid gap-2 pt-1", compact ? "grid-cols-1" : "sm:grid-cols-2")}>
            {SUGGESTIONS.map((s) => (
              <button key={s} className="btn btn-outline btn-sm h-auto justify-start whitespace-normal py-2 text-left font-normal" onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
        {loading && (
          <div className="chat chat-start">
            <div className="chat-image">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">
                <LuBot />
              </div>
            </div>
            <div className="chat-bubble bg-base-200 text-base-content">
              <span className="loading loading-dots loading-sm" />
            </div>
          </div>
        )}
        {error && (
          <div role="alert" className="alert alert-error alert-soft text-sm">
            <LuTriangleAlert />
            <span>{error}</span>
            <button className="btn btn-ghost btn-xs" onClick={retry}>
              <LuRotateCcw /> Retry
            </button>
          </div>
        )}
        <div ref={bottom} />
      </div>
      <form
        className="flex items-end gap-2 border-t border-base-300 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <textarea
          className="textarea textarea-sm min-h-10 flex-1 resize-none"
          rows={1}
          placeholder="Ask about recycling, categories, pickups…"
          value={input}
          maxLength={2000}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          aria-label="Message"
        />
        <button className="btn btn-primary btn-square" disabled={loading || !input.trim()} aria-label="Send">
          {loading ? <span className="loading loading-spinner loading-sm" /> : <LuSend />}
        </button>
      </form>
    </div>
  );
}
