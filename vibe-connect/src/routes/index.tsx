import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/Logo";
import { useTheme } from "@/lib/theme";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "VibeRu — Find people who match your vibe." },
      { name: "description", content: "Less swipe, more soul. AI-powered, personality-first matchmaking for people who want something real." },
      { property: "og:title", content: "VibeRu — Find people who match your vibe." },
      { property: "og:description", content: "Less swipe, more soul. AI-powered, personality-first matchmaking." },
    ],
  }),
});

function Landing() {
  const { theme, toggle } = useTheme();
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* TOP BAR */}
      <header className="fixed top-0 inset-x-0 z-40 px-4 pt-4">
        <div className="mx-auto max-w-6xl glass rounded-full px-5 py-2.5 flex items-center justify-between shadow-soft">
          <a href="#top" className="flex items-center gap-2">
            <Logo size={28} />
            <span className="font-display text-lg font-semibold tracking-tight">VibeRu</span>
            <span className="ml-1 text-[10px] uppercase tracking-widest text-muted-foreground">beta</span>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#how" className="hover:text-foreground transition">How it works</a>
            <a href="#features" className="hover:text-foreground transition">Features</a>
            <a href="#stories" className="hover:text-foreground transition">Stories</a>
            <a href="#faq" className="hover:text-foreground transition">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={toggle} aria-label="Toggle theme" className="size-9 rounded-full bg-muted hover:bg-accent transition flex items-center justify-center text-base">
              {theme === "dark" ? "☾" : "☀"}
            </button>
            <Link to="/login" className="hidden sm:inline-flex text-sm px-4 py-2 rounded-full hover:bg-muted transition">Sign in</Link>
            <Link to="/signup" className="text-sm px-4 py-2 rounded-full bg-foreground text-background hover:opacity-90 transition">Get started</Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="top" className="relative pt-40 pb-32 px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-20 -left-40 size-[520px] rounded-full bg-gradient-warm blur-3xl opacity-40 animate-float-slow" />
          <div className="absolute top-60 right-[-160px] size-[480px] rounded-full bg-gradient-sunset blur-3xl opacity-35 animate-float-slow" style={{ animationDelay: "-7s" }} />
          <div className="absolute bottom-0 left-1/3 size-[420px] rounded-full bg-amber/30 blur-3xl opacity-30" />
        </div>

        <div className="mx-auto max-w-5xl text-center animate-fade-up">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-muted-foreground mb-8">
            <span className="size-1.5 rounded-full bg-primary animate-pulse" />
            AI-powered · personality-first · launching soon
          </div>
          <h1 className="font-display text-5xl sm:text-7xl md:text-[88px] leading-[0.95] font-semibold tracking-tight">
            Find people who <br className="hidden sm:block" />
            match your <span className="text-gradient-warm italic">vibe.</span>
          </h1>
          <p className="mt-7 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Less swipe. More soul. VibeRu reads how you connect — not just how you look — and quietly introduces you to the right humans.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link to="/signup" className="group relative inline-flex items-center gap-2 rounded-full bg-foreground text-background px-7 py-3.5 text-sm font-medium shadow-glow hover:scale-[1.02] active:scale-[0.98] transition">
              Get started
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
            <a href="#features" className="inline-flex items-center gap-2 glass rounded-full px-7 py-3.5 text-sm font-medium hover:bg-muted/60 transition">
              Explore features
            </a>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">Free during beta · Safety verified · Built for adults who want something real</p>
        </div>

        {/* Floating preview cards */}
        <div className="relative mx-auto mt-20 max-w-4xl h-[360px] sm:h-[420px]">
          <FloatingCard className="left-0 top-6 rotate-[-6deg]" delay={0} name="Aria" tag="Calm Romantic" pct={94} hue="from-rose-300 to-amber-200" />
          <FloatingCard className="left-1/2 -translate-x-1/2 top-0 z-10 scale-110" delay={200} name="Kai" tag="Playful Explorer" pct={89} hue="from-orange-300 to-rose-300" />
          <FloatingCard className="right-0 top-10 rotate-[6deg]" delay={400} name="Noor" tag="Soft Idealist" pct={91} hue="from-amber-200 to-rose-300" />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="How it works" title="Three small steps to something real." />
          <div className="grid md:grid-cols-3 gap-6 mt-14">
            {[
              { n: "01", t: "Tell us your vibe", d: "A short, thoughtful onboarding. No essays, no quizzes from 2014." },
              { n: "02", t: "Meet your matches", d: "We surface a few high-compatibility people a day. Not a feed. A list." },
              { n: "03", t: "Start with a real moment", d: "AI-suggested icebreakers based on what you actually share." },
            ].map((s, i) => (
              <div key={s.n} className="relative glass rounded-3xl p-7 hover:shadow-card transition-all duration-500" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="font-display text-4xl text-gradient-warm font-semibold">{s.n}</div>
                <h3 className="mt-4 text-xl font-semibold">{s.t}</h3>
                <p className="mt-2 text-muted-foreground text-sm leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-6 py-24 sm:py-32 bg-gradient-soft dark:bg-gradient-night">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="What makes it different" title="Built for the way you actually fall for someone." />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-14">
            <Feature title="Personality-based matching" body="We compare communication styles, attachment patterns, and energy — not selfies." icon="◐" />
            <Feature title="AI-generated icebreakers" body="Specific, never cringe. Based on what you both quietly love." icon="✦" />
            <Feature title="Safe & authentic" body="Photo verification, blocked screenshots in chat, and zero tolerance for the weird stuff." icon="◇" />
            <Feature title="Voice intros" body="Thirty seconds of someone's actual voice tells you more than 30 photos." icon="◉" />
            <Feature title="Vibe analysis" body="Your living personality profile. Updated as you grow." icon="◍" />
            <Feature title="Compatibility insights" body="Not just a number — the why behind every match." icon="◈" />
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="stories" className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Real stories" title="Quiet matches. Loud feelings." />
          <div className="grid md:grid-cols-3 gap-5 mt-14">
            {[
              { q: "I deleted three other apps the day I joined. The matches just… felt right.", n: "Maya, 27" },
              { q: "First date with someone from VibeRu lasted six hours. We forgot to order dessert.", n: "Daniel, 31" },
              { q: "It's the first dating app that didn't make me feel like a product.", n: "Riya, 25" },
            ].map((t) => (
              <figure key={t.n} className="glass rounded-3xl p-7 shadow-soft">
                <blockquote className="font-display text-xl leading-snug">"{t.q}"</blockquote>
                <figcaption className="mt-4 text-sm text-muted-foreground">— {t.n}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-6 py-24 sm:py-32 bg-gradient-soft dark:bg-gradient-night">
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow="Questions" title="Everything you might be wondering." center />
          <div className="mt-12 space-y-3">
            {FAQ.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-4xl rounded-4xl bg-gradient-warm p-12 sm:p-16 text-center shadow-glow noise relative overflow-hidden">
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-white">Your person is out there.</h2>
          <p className="mt-4 text-white/85 max-w-xl mx-auto">Take five quiet minutes. We'll do the rest.</p>
          <Link to="/signup" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white text-plum px-7 py-3.5 text-sm font-medium hover:scale-[1.02] transition">
            Begin your vibe →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-6 py-12 border-t border-border">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Logo size={24} />
            <span className="font-display text-base font-semibold">VibeRu</span>
            <span className="text-xs text-muted-foreground ml-2">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Safety</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({ eyebrow, title, center }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <div className="text-xs uppercase tracking-[0.2em] text-primary font-medium">{eyebrow}</div>
      <h2 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl">{title}</h2>
    </div>
  );
}

function Feature({ title, body, icon }: { title: string; body: string; icon: string }) {
  return (
    <div className="group rounded-3xl p-7 bg-card border border-border hover:border-primary/40 hover:shadow-card transition-all">
      <div className="size-11 rounded-2xl bg-gradient-warm text-white flex items-center justify-center text-lg shadow-glow">{icon}</div>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

const FAQ = [
  { q: "How is VibeRu different from other dating apps?", a: "We don't optimize for swipes. We model how you communicate, what you value, and what energy you bring — and only show you a few people a day who genuinely fit." },
  { q: "Is the AI reading my conversations?", a: "No. AI suggestions are generated from your shared profile traits, not your private messages. Your chats are yours." },
  { q: "Is it free?", a: "Free during beta. We'll add a thoughtful premium tier later for power features — never anything that hides matches behind a paywall." },
  { q: "How do you keep it safe?", a: "Photo verification, in-app reporting that an actual human reviews, and chat tools that protect privacy by default." },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left glass rounded-2xl px-6 py-5 hover:bg-muted/50 transition group">
      <div className="flex items-center justify-between gap-6">
        <span className="font-medium">{q}</span>
        <span className={`text-2xl text-muted-foreground transition-transform ${open ? "rotate-45" : ""}`}>+</span>
      </div>
      <div className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"}`}>
        <p className="overflow-hidden text-sm text-muted-foreground leading-relaxed">{a}</p>
      </div>
    </button>
  );
}

function FloatingCard({ className, name, tag, pct, hue, delay }: { className: string; name: string; tag: string; pct: number; hue: string; delay: number }) {
  return (
    <div
      className={`absolute w-56 sm:w-64 rounded-3xl glass-strong shadow-card overflow-hidden animate-fade-up ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`aspect-[3/4] bg-gradient-to-br ${hue} relative`}>
        <div className="absolute top-3 right-3 glass-strong rounded-full px-2.5 py-1 text-xs font-medium">{pct}%</div>
        <div className="absolute bottom-3 left-3 right-3">
          <div className="text-white font-display text-2xl font-semibold drop-shadow">{name}</div>
          <div className="text-white/90 text-xs mt-0.5">{tag}</div>
        </div>
      </div>
    </div>
  );
}
