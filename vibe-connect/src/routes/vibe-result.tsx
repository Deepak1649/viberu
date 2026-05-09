import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/Logo";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/vibe-result")({
  beforeLoad: () => requireSession(),
  component: VibeResult,
});

function VibeResult() {
  const { data: vibeResult, isPending } = useQuery({
    queryKey: ["vibeResult"],
    queryFn: () => api.vibeResult(),
  });

  if (isPending || !vibeResult) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <Logo size={26} />
        <p className="text-muted-foreground text-sm">Reading your answers…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 size-[800px] rounded-full bg-gradient-warm blur-3xl opacity-25 animate-float-slow" />
      </div>

      <header className="px-6 py-5 flex items-center gap-2">
        <Logo size={26} />
        <span className="font-display font-semibold">VibeRu</span>
      </header>

      <main className="px-6 pb-32">
        <div className="mx-auto max-w-3xl">
          <div className="text-center animate-fade-up">
            <div className="text-xs uppercase tracking-[0.25em] text-primary font-medium">Your vibe is in</div>
            <h1 className="mt-4 font-display text-5xl sm:text-7xl font-semibold tracking-tight">
              You're a <span className="text-gradient-warm italic">{vibeResult.label}</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl mx-auto">{vibeResult.tagline}</p>
          </div>

          <div className="mt-12 rounded-4xl bg-gradient-warm p-1 shadow-glow animate-fade-up" style={{ animationDelay: "120ms" }}>
            <div className="rounded-[calc(theme(borderRadius.4xl)-4px)] bg-card p-8 sm:p-10 noise relative">
              <p className="text-base sm:text-lg leading-relaxed">{vibeResult.summary}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {vibeResult.tags.map((t) => (
                  <span key={t} className="glass rounded-full px-3.5 py-1.5 text-xs font-medium">{t}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-4 animate-fade-up" style={{ animationDelay: "200ms" }}>
            {vibeResult.bars.map((b, idx) => (
              <div key={b.label} className="rounded-2xl bg-card border border-border p-5">
                <div className="flex items-baseline justify-between mb-2">
                  <div>
                    <div className="font-medium">{b.label}</div>
                    <div className="text-xs text-muted-foreground">{b.hint}</div>
                  </div>
                  <div className="font-display text-2xl font-semibold text-gradient-warm">{b.value}</div>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-gradient-warm rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${b.value}%`, transitionDelay: `${idx * 100}ms` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 glass-strong rounded-3xl p-7 animate-fade-up" style={{ animationDelay: "300ms" }}>
            <div className="text-xs uppercase tracking-[0.2em] text-primary font-medium">You'll likely click with</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {vibeResult.match.map((m) => (
                <span key={m} className="rounded-full bg-foreground text-background px-4 py-2 text-sm">{m}</span>
              ))}
            </div>
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 inset-x-0 px-6 py-5 glass-strong border-t border-border">
        <div className="mx-auto max-w-3xl flex justify-end">
          <Link to="/discover" className="rounded-full bg-foreground text-background px-7 py-3 text-sm font-medium hover:opacity-90 shadow-soft transition">
            Meet your matches →
          </Link>
        </div>
      </div>
    </div>
  );
}
