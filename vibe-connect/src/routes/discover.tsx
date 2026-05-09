import { createFileRoute } from "@tanstack/react-router";
import type { Profile } from "@/types/profile";
import { ProfileCard } from "@/components/ProfileCard";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/discover")({
  beforeLoad: () => requireSession(),
  component: Discover,
});

const FILTERS = ["Nearby", "Long-term", "Open", "Deep Thinkers", "Playful", "Verified"];

function Discover() {
  const [active, setActive] = useState<string>("Nearby");

  const { data = [], isPending } = useQuery({
    queryKey: ["discover", active],
    queryFn: () => api.discover(active) as Promise<Profile[]>,
  });

  return (
    <div className="min-h-screen bg-background pb-32 md:pb-16 pt-24 md:pt-28 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-primary font-medium">Today's vibe</div>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight">
              A few people <span className="text-gradient-warm italic">we think you'll love.</span>
            </h1>
            <p className="mt-2 text-muted-foreground text-sm">Quietly curated. Updated every morning.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-gradient-warm" />
            {isPending ? "Loading…" : `${data.length} ${data.length === 1 ? "person" : "people"} right now`}
          </div>
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
          {FILTERS.map((f) => {
            const a = active === f;
            return (
              <button
                key={f}
                onClick={() => setActive(f)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm border transition-all ${
                  a
                    ? "bg-foreground text-background border-foreground shadow-soft"
                    : "bg-card border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {f}
              </button>
            );
          })}
          <button className="shrink-0 ml-auto rounded-full px-4 py-2 text-sm glass border border-border hover:bg-muted transition flex items-center gap-2">
            <span>⊜</span> Filters
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-fr">
          {data.map((p, i) => (
            <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
              <ProfileCard p={p} />
            </div>
          ))}
        </div>

        {!isPending && data.length === 0 && (
          <p className="mt-12 text-center text-muted-foreground text-sm">No one new here yet — check back soon.</p>
        )}

        <div className="mt-16 rounded-3xl bg-gradient-warm p-1 shadow-glow">
          <div className="rounded-[calc(theme(borderRadius.3xl)-4px)] bg-card p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-primary font-medium">VibeRu+</div>
              <h3 className="mt-2 font-display text-2xl font-semibold">See why someone matched you, before you tap.</h3>
              <p className="mt-1 text-sm text-muted-foreground">Compatibility insights, voice intros, and unlimited daily picks.</p>
            </div>
            <button className="rounded-full bg-foreground text-background px-6 py-3 text-sm font-medium hover:opacity-90 transition shadow-soft">
              Try premium
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
