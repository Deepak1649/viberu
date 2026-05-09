import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import type { Profile } from "@/types/profile";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { toast } from "sonner";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/profile/$id")({
  beforeLoad: () => requireSession(),
  component: ProfileDetail,
});

function ProfileDetail() {
  const { id } = Route.useParams();
  const nav = useNavigate();

  const { data: p, isPending } = useQuery({
    queryKey: ["profile", id],
    queryFn: () => api.profile(id) as Promise<Profile>,
  });

  if (isPending || !p) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm">
        {isPending ? "Loading profile…" : "Profile unavailable."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32 pt-24 md:pt-28 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={() => nav({ to: "/discover" })} className="text-sm text-muted-foreground hover:text-foreground mb-4">← Back to discover</button>

        <div className="relative rounded-4xl overflow-hidden shadow-card animate-fade-up">
          <div className="aspect-[4/5] sm:aspect-[16/10]">
            <img src={p.photos[0]} alt={p.name} className="h-full w-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute top-4 right-4 glass-strong rounded-full px-4 py-2 text-sm font-medium flex items-center gap-2">
            <span className="size-2 rounded-full bg-gradient-warm" /> {p.compatibility}% vibe match
          </div>
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <h1 className="font-display text-5xl sm:text-6xl font-semibold">
              {p.name} <span className="text-white/85 font-normal text-3xl">{p.age}</span>
            </h1>
            <p className="mt-1 text-white/85 text-sm">{p.neighborhood} · {p.distanceKm.toFixed(1)} km · {p.goals}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {p.vibeTags.map((t) => (
                <span key={t} className="rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs">{t}</span>
              ))}
            </div>
          </div>
        </div>

        <Section title="Why you match">
          <p className="text-base leading-relaxed">{p.whyMatch}</p>
          <div className="mt-5 grid sm:grid-cols-2 gap-3">
            {p.sharedTraits.map((t) => (
              <div key={t} className="rounded-2xl bg-card border border-border p-4 flex items-center gap-3">
                <div className="size-9 rounded-xl bg-gradient-warm text-white flex items-center justify-center text-sm">✦</div>
                <span className="text-sm">You both value <span className="font-medium">{t.toLowerCase()}</span></span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="A bit about me">
          <p className="font-display text-2xl leading-snug">"{p.bio}"</p>
        </Section>

        <Section title="Prompts">
          <div className="space-y-4">
            {p.prompts.map((pr, i) => (
              <div key={i} className="rounded-3xl bg-card border border-border p-6 shadow-soft">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{pr.q}</div>
                <div className="mt-2 font-display text-xl">{pr.a}</div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Moments">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {p.photos.map((src, i) => (
              <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-muted">
                <img src={src} alt="" className="h-full w-full object-cover hover:scale-105 transition-transform duration-700" loading="lazy" />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Interests">
          <div className="flex flex-wrap gap-2">
            {p.interests.map((t) => <Chip key={t}>{t}</Chip>)}
          </div>
        </Section>

        <div className="grid sm:grid-cols-2 gap-5 mt-10">
          <div className="rounded-3xl bg-gradient-soft dark:bg-gradient-night p-6 border border-border">
            <h3 className="font-display text-xl font-semibold">On repeat</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {p.music.length ? p.music.map((m) => <li key={m} className="flex items-center gap-2"><span className="text-primary">♪</span>{m}</li>) : (
                <li className="text-muted-foreground">Share yours in chat ✦</li>
              )}
            </ul>
          </div>
          <div className="rounded-3xl bg-card border border-border p-6">
            <h3 className="font-display text-xl font-semibold">Lifestyle</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {p.lifestyle.map((m) => <li key={m} className="flex items-center gap-2"><span className="text-primary">●</span>{m}</li>)}
            </ul>
          </div>
        </div>

        <Section title="Voice intro">
          <div className="rounded-3xl glass-strong p-6 flex items-center gap-4">
            <button type="button" className="relative size-14 rounded-full bg-gradient-warm text-white flex items-center justify-center text-xl shadow-glow">
              ▶
              <span className="absolute inset-0 rounded-full bg-primary/40 animate-pulse-ring" />
            </button>
            <div className="flex-1">
              <div className="text-sm font-medium">"Hi, I'm {p.name} — here's something I never say in my bio…"</div>
              <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden"><div className="h-full w-1/3 bg-gradient-warm rounded-full" /></div>
            </div>
            <span className="text-xs text-muted-foreground">0:24</span>
          </div>
        </Section>
      </div>

      <div className="fixed bottom-20 md:bottom-6 inset-x-0 px-4 z-30">
        <div className="mx-auto max-w-md glass-strong rounded-full p-2 flex items-center gap-2 shadow-card">
          <button type="button" className="size-12 rounded-full bg-muted hover:bg-accent transition flex items-center justify-center" aria-label="Pass">↪</button>
          <Link to="/chat/$id" params={{ id: p.id }} className="flex-1 rounded-full bg-foreground text-background py-3 text-sm font-medium hover:opacity-90 transition text-center">
            Send a vibe →
          </Link>
          <button
            type="button"
            onClick={() => {
              void api.likeUser(p.id).then((out) => toast.success(out.matched ? "It's a match!" : "Sent your vibe")).catch(() => toast.error("Couldn't send"));
            }}
            className="size-12 rounded-full bg-gradient-warm text-white flex items-center justify-center shadow-glow"
            aria-label="Like"
          >
            ♥
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10 animate-fade-up">
      <h2 className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-4">{title}</h2>
      {children}
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-card border border-border px-3.5 py-1.5 text-sm">{children}</span>;
}
