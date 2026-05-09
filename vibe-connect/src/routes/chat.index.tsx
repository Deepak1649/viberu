import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/chat/")({
  beforeLoad: () => requireSession(),
  component: ChatList,
});

function ChatList() {
  const { data = [], isPending } = useQuery({
    queryKey: ["chatThreads"],
    queryFn: () => api.chatThreads(),
  });

  return (
    <div className="min-h-screen bg-background pt-24 md:pt-28 pb-32 md:pb-16 px-4 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="text-xs uppercase tracking-[0.2em] text-primary font-medium">Conversations</div>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">Your <span className="text-gradient-warm italic">chats.</span></h1>

        <div className="mt-8 space-y-2">
          {isPending ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No chats yet — match with someone first.</p>
          ) : (
            data.map((c) => (
              <Link
                key={c.id}
                to="/chat/$id"
                params={{ id: c.peerUserId }}
                className="flex items-center gap-4 rounded-2xl bg-card border border-border p-4 hover:bg-muted/50 transition"
              >
                <div className="relative size-14 rounded-2xl overflow-hidden shrink-0">
                  <img src={c.peerPhoto} alt="" className="h-full w-full object-cover" />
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
