import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/matches")({
  beforeLoad: () => requireSession(),
  component: Matches,
});

function Matches() {
  const [showCelebrate, setShowCelebrate] = useState(true);

  const matchesQuery = useQuery({
    queryKey: ["matches"],
    queryFn: () => api.matches(),
  });

  const threadsQuery = useQuery({
    queryKey: ["chatThreads"],
    queryFn: () => api.chatThreads(),
  });

  const matches = matchesQuery.data ?? [];
  const threads = threadsQuery.data ?? [];
  const primary = matches[0];
  const secondary = matches[1];

  return (
    <div className="min-h-screen bg-background pt-24 md:pt-28 pb-32 md:pb-16 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="text-xs uppercase tracking-[0.2em] text-primary font-medium">Mutual vibes</div>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight">
          {matches.length > 0 ? (
            <>
              {matches.length} new <span className="text-gradient-warm italic">connections.</span>
            </>
          ) : (
            <>
              Your <span className="text-gradient-warm italic">matches.</span>
            </>
          )}
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">When you both liked each other, magic.</p>

        {primary && showCelebrate && (
          <div className="mt-8 relative rounded-3xl bg-gradient-warm p-1 shadow-glow animate-fade-up">
            <div className="rounded-[calc(theme(borderRadius.3xl)-4px)] bg-card p-7 noise relative overflow-hidden">
              <button onClick={() => setShowCelebrate(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground" aria-label="Close">×</button>
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative">
                  <div className="size-24 rounded-full overflow-hidden border-4 border-card shadow-card">
                    <img src={primary.photo} alt="" className="h-full w-full object-cover" />
                  </div>
                  {secondary && (
                    <div className="size-24 rounded-full overflow-hidden border-4 border-card shadow-card -ml-8 inline-block absolute -right-16 top-0">
                      <img src={secondary.photo} alt="" className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="absolute -top-2 -right-20 size-10 rounded-full bg-gradient-warm flex items-center justify-center text-white shadow-glow">♥</div>
                </div>
                <div className="flex-1 sm:ml-16 text-center sm:text-left">
                  <div className="font-display text-2xl font-semibold">It's a vibe with {primary.name}.</div>
                  <p className="mt-1 text-sm text-muted-foreground">{primary.whyMatch}</p>
                  <div className="mt-3 flex flex-wrap gap-2 justify-center sm:justify-start">
                    <span className="rounded-full bg-foreground text-background px-3 py-1 text-xs">{primary.compatibility}% match</span>
                    <span className="glass rounded-full px-3 py-1 text-xs">AI icebreaker ready</span>
                  </div>
                </div>
                <Link to="/chat/$id" params={{ id: primary.userId }} className="rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-medium hover:opacity-90 transition">
                  Say hi →
                </Link>
              </div>
            </div>
          </div>
        )}

        <h2 className="mt-12 text-sm font-medium text-muted-foreground">New matches</h2>
        {matchesQuery.isPending ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading matches…</p>
        ) : matches.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Like people from Discover — mutual vibes land here.</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {matches.map((m) => (
              <Link
                key={m.userId}
                to="/profile/$id"
                params={{ id: m.userId }}
                className="group relative aspect-[3/4] rounded-3xl overflow-hidden shadow-soft hover:shadow-card transition"
              >
                <img src={m.photo} alt={m.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="font-display text-xl font-semibold">{m.name}</div>
                  <div className="text-xs text-white/80">{m.compatibility}% match</div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <h2 className="mt-12 text-sm font-medium text-muted-foreground">Your conversations</h2>
        <div className="mt-4 space-y-2">
          {threadsQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Loading chats…</p>
          ) : (
            threads.map((c) => (
              <Link
                key={c.id}
                to="/chat/$id"
                params={{ id: c.peerUserId }}
                className="flex items-center gap-4 rounded-2xl bg-card border border-border p-4 hover:bg-muted/50 transition"
              >
                <div className="relative size-14 rounded-2xl overflow-hidden shrink-0">
                  <img src={c.peerPhoto} alt={c.peerName} className="h-full w-full object-cover" />
                  {c.peerOnline && <span className="absolute bottom-1 right-1 size-3 rounded-full bg-emerald-400 border-2 border-card" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between">
                    <div className="font-medium">{c.peerName}</div>
                    <div className="text-xs text-muted-foreground">{c.timeLabel}</div>
                  </div>
                  <div className="text-sm text-muted-foreground truncate">{c.lastMessage}</div>
                </div>
                {c.unread > 0 && <span className="size-6 rounded-full bg-gradient-warm text-white text-xs flex items-center justify-center shadow-glow">{c.unread}</span>}
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
