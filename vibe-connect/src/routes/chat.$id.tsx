import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Profile } from "@/types/profile";
import { api } from "@/services/api";
import { getChatSocket } from "@/lib/chatSocket";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/chat/$id")({
  beforeLoad: () => requireSession(),
  component: ChatDetail,
});

type UiMsg = { id: string; from: "me" | "them"; text: string; time: string };

function ChatDetail() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [peerTyping, setPeerTyping] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>();

  const profileQuery = useQuery({
    queryKey: ["profile", id],
    queryFn: () => api.profile(id) as Promise<Profile>,
  });

  const { data: messageData = [], refetch: refetchMessages } = useQuery({
    queryKey: ["messages", id],
    queryFn: () => api.messages(id) as Promise<UiMsg[]>,
  });

  const suggestionsQuery = useQuery({
    queryKey: ["suggestions", id],
    queryFn: () => api.chatSuggestions(id),
  });

  const p = profileQuery.data;
  const messages = messageData;

  useEffect(() => {
    try {
      const s = getChatSocket();
      s.emit("join_conversation", { peerUserId: id });

      const onMsg = () => {
        void refetchMessages();
        void qc.invalidateQueries({ queryKey: ["chatThreads"] });
      };

      const onTyping = (evt: { fromUserId?: string; typing?: boolean }) => {
        if (evt.fromUserId === id) setPeerTyping(Boolean(evt.typing));
      };

      s.on("message_new", onMsg);
      s.on("typing", onTyping);

      return () => {
        s.off("message_new", onMsg);
        s.off("typing", onTyping);
      };
    } catch {
      return undefined;
    }
  }, [id, refetchMessages, qc]);

  const emitTyping = (typing: boolean) => {
    try {
      const s = getChatSocket();
      s.emit("typing", { peerUserId: id, typing });
    } catch {
      /* socket unavailable */
    }
  };

  const send = (text: string) => {
    if (!text.trim()) return;
    void api
      .sendMessage(id, text)
      .then(() => {
        void refetchMessages();
        void qc.invalidateQueries({ queryKey: ["chatThreads"] });
      })
      .catch(() => {
        /* handled silently — toast optional */
      });
    setInput("");
    emitTyping(false);
  };

  if (!p) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm">
        {profileQuery.isPending ? "Opening chat…" : "Couldn't load profile."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 glass-strong border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={() => nav({ to: "/chat" })} className="p-2 -ml-2 rounded-full hover:bg-muted transition" aria-label="Back">←</button>
        <Link to="/profile/$id" params={{ id: p.id }} className="flex items-center gap-3 flex-1 min-w-0">
          <div className="relative size-10 rounded-full overflow-hidden">
            <img src={p.photos[0]} alt="" className="h-full w-full object-cover" />
            {p.online && <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 border-2 border-card" />}
          </div>
          <div className="min-w-0">
            <div className="font-medium truncate">{p.name}</div>
            <div className="text-xs text-muted-foreground">
              {p.online ? "Online now" : "Away"} · {p.compatibility}% match
            </div>
          </div>
        </Link>
        <button className="size-9 rounded-full hover:bg-muted transition flex items-center justify-center" aria-label="More">⋯</button>
      </header>

      <main className="flex-1 px-4 py-6 overflow-y-auto">
        <div className="mx-auto max-w-2xl space-y-3">
          <div className="text-center my-6">
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-muted-foreground">
              <span>✦</span> You matched — make it a real moment
            </div>
          </div>

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"} animate-fade-up`}>
              <div className={`max-w-[80%] rounded-3xl px-4 py-3 text-[15px] ${
                m.from === "me"
                  ? "bg-foreground text-background rounded-br-md shadow-soft"
                  : "bg-card border border-border rounded-bl-md"
              }`}>
                {m.text}
                <div className={`text-[10px] mt-1 ${m.from === "me" ? "text-background/60" : "text-muted-foreground"}`}>{m.time}</div>
              </div>
            </div>
          ))}

          {peerTyping && (
            <div className="flex justify-start">
              <div className="bg-card border border-border rounded-3xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" />
                <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.15s" }} />
                <span className="size-1.5 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0.3s" }} />
              </div>
            </div>
          )}
        </div>
      </main>

      {showSuggestions && (
        <div className="px-4 pb-2">
          <div className="mx-auto max-w-2xl">
            <div className="flex items-center justify-between mb-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="text-primary">✦</span> Vibe suggestions</span>
              <button type="button" onClick={() => setShowSuggestions(false)} className="hover:text-foreground">Hide</button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {(suggestionsQuery.data ?? []).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="shrink-0 glass rounded-full px-4 py-2 text-sm hover:bg-muted transition whitespace-nowrap"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer className="sticky bottom-0 glass-strong border-t border-border px-4 py-3">
        <div className="mx-auto max-w-2xl flex items-end gap-2">
          <button type="button" className="size-10 rounded-full bg-muted hover:bg-accent transition flex items-center justify-center" aria-label="Add image">＋</button>
          <div className="flex-1 rounded-3xl bg-card border border-border focus-within:ring-2 focus-within:ring-ring transition">
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                emitTyping(true);
                clearTimeout(typingTimer.current);
                typingTimer.current = setTimeout(() => emitTyping(false), 1200);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder="Say something real…"
              rows={1}
              className="w-full bg-transparent px-4 py-3 text-sm outline-none resize-none max-h-32"
            />
          </div>
          <button
            type="button"
            onClick={() => send(input)}
            className="size-10 rounded-full bg-gradient-warm text-white flex items-center justify-center shadow-glow hover:scale-105 transition"
            aria-label="Send"
          >
            ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
