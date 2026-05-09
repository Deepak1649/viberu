import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { api } from "@/services/api";
import { toast } from "sonner";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/onboarding")({
  beforeLoad: () => requireSession(),
  component: Onboarding,
});

type Step = {
  key: string;
  title: string;
  subtitle: string;
  render: (s: State, set: (p: Partial<State>) => void) => React.ReactNode;
};

type State = {
  photoUrls: string[];
  name: string;
  age: number;
  gender: string;
  interestedIn: string[];
  location: string;
  goals: string;
  interests: string[];
  weekend: string;
  conflict: string;
  stability: number;
  connection: string;
  socialEnergy: number;
  communication: string;
};

const initial: State = {
  photoUrls: [],
  name: "",
  age: 25,
  gender: "",
  interestedIn: [],
  location: "",
  goals: "",
  interests: [],
  weekend: "",
  conflict: "",
  stability: 50,
  connection: "",
  socialEnergy: 50,
  communication: "",
};

function Onboarding() {
  const nav = useNavigate();
  const [s, setS] = useState<State>(initial);
  const [i, setI] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const set = (p: Partial<State>) => setS((prev) => ({ ...prev, ...p }));

  const steps: Step[] = useMemo(() => [
    { key: "photos", title: "Show us a few moments.", subtitle: "Pick three to six photos that feel like you.", render: (st, setState) => <PhotoStep urls={st.photoUrls} onUrls={(urls) => setState({ photoUrls: urls })} /> },
    { key: "name", title: "What should people call you?", subtitle: "First name only. Make it the one you actually use.", render: (st, setState) => <Input value={st.name} onChange={(v) => setState({ name: v })} placeholder="Your first name" /> },
    { key: "age", title: "How old are you?", subtitle: "We use this to suggest people in your range.", render: (st, setState) => <AgeStep s={st} set={setState} /> },
    { key: "gender", title: "How do you identify?", subtitle: "You can change this anytime.", render: (st, setState) => <Choice value={st.gender} onChange={(v) => setState({ gender: v })} options={["Woman", "Man", "Non-binary", "Prefer to self-describe"]} /> },
    { key: "interestedIn", title: "Who would you like to meet?", subtitle: "Pick one or more.", render: (st, setState) => <Multi value={st.interestedIn} onChange={(v) => setState({ interestedIn: v })} options={["Women", "Men", "Non-binary", "Everyone"]} /> },
    { key: "location", title: "Where's home right now?", subtitle: "We'll show you people nearby first.", render: (st, setState) => <Input value={st.location} onChange={(v) => setState({ location: v })} placeholder="Neighborhood or city" /> },
    { key: "goals", title: "What kind of relationship are you open to?", subtitle: "There are no wrong answers.", render: (st, setState) => <Choice value={st.goals} onChange={(v) => setState({ goals: v })} options={["Long-term", "Open to serious", "Something thoughtful & casual", "Still figuring it out"]} /> },
    { key: "interests", title: "Pick what lights you up.", subtitle: "Choose at least four.", render: (st, setState) => <Multi value={st.interests} onChange={(v) => setState({ interests: v })} options={INTERESTS} /> },
    { key: "weekend", title: "What's your ideal weekend?", subtitle: "The honest answer, not the impressive one.", render: (st, setState) => <Choice value={st.weekend} onChange={(v) => setState({ weekend: v })} options={["Quiet morning, slow afternoon, one good plan", "Out the whole day, dancing by night", "Long drive somewhere new", "Cooking, books, my person"]} /> },
    { key: "conflict", title: "How do you handle conflict?", subtitle: "Choose what's most true.", render: (st, setState) => <Choice value={st.conflict} onChange={(v) => setState({ conflict: v })} options={["Talk it through, calmly, soon", "Need space, then come back", "Direct and quick — clear the air fast", "I avoid it more than I'd like to"]} /> },
    { key: "stability", title: "Stability or spontaneity?", subtitle: "Slide where you actually live.", render: (st, setState) => <Slider value={st.stability} onChange={(v) => setState({ stability: v })} left="Stability" right="Spontaneity" /> },
    { key: "connection", title: "What kind of connection are you craving?", subtitle: "There can be more than one — pick the strongest.", render: (st, setState) => <Choice value={st.connection} onChange={(v) => setState({ connection: v })} options={["Deep and slow", "Playful and curious", "Steady and warm", "Adventurous and alive"]} /> },
    { key: "socialEnergy", title: "How do you recharge?", subtitle: "Energy in vs energy out.", render: (st, setState) => <Slider value={st.socialEnergy} onChange={(v) => setState({ socialEnergy: v })} left="Quiet alone time" right="Around people" /> },
    { key: "communication", title: "Your communication style.", subtitle: "Be honest — this helps us match better.", render: (st, setState) => <Choice value={st.communication} onChange={(v) => setState({ communication: v })} options={["Thoughtful and reflective", "Playful and warm", "Direct and clear", "Soft and gentle"]} /> },
  ], []);

  const step = steps[i];
  const progress = ((i + 1) / steps.length) * 100;

  const next = () => {
    if (i === steps.length - 1) {
      setSubmitting(true);
      void api
        .completeOnboarding({
          photoUrls: s.photoUrls,
          displayName: s.name.trim(),
          age: s.age,
          gender: s.gender,
          interestedIn: s.interestedIn,
          locationLabel: s.location.trim(),
          goals: s.goals,
          interests: s.interests,
          weekend: s.weekend,
          conflict: s.conflict,
          stability: s.stability,
          connection: s.connection,
          socialEnergy: s.socialEnergy,
          communication: s.communication,
          bio: "",
        })
        .then(() => {
          nav({ to: "/vibe-result" });
        })
        .catch(() => toast.error("Couldn't save your profile"))
        .finally(() => setSubmitting(false));
      return;
    }
    setI(i + 1);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 size-[700px] rounded-full bg-gradient-warm blur-3xl opacity-20" />
      </div>

      <header className="px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Logo size={26} />
          <span className="font-display font-semibold">VibeRu</span>
        </div>
        <button type="button" onClick={() => nav({ to: "/" })} className="text-sm text-muted-foreground hover:text-foreground">Save & exit</button>
      </header>

      <div className="px-6">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Step {i + 1} of {steps.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div className="h-full bg-gradient-warm transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <main className="px-6 py-12 sm:py-16">
        <div key={step.key} className="mx-auto max-w-xl animate-fade-up">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">{step.title}</h1>
          <p className="mt-3 text-muted-foreground">{step.subtitle}</p>
          <div className="mt-10">{step.render(s, set)}</div>
        </div>
      </main>

      <div className="fixed bottom-0 inset-x-0 px-6 py-5 glass-strong border-t border-border">
        <div className="mx-auto max-w-xl flex items-center justify-between">
          <button
            type="button"
            onClick={() => setI(Math.max(0, i - 1))}
            disabled={i === 0}
            className="text-sm text-muted-foreground disabled:opacity-30 hover:text-foreground transition"
          >
            ← Back
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={next}
            className="rounded-full bg-foreground text-background px-7 py-3 text-sm font-medium hover:opacity-90 shadow-soft transition disabled:opacity-50"
          >
            {i === steps.length - 1 ? (submitting ? "Saving…" : "See my vibe →") : "Continue →"}
          </button>
        </div>
      </div>
    </div>
  );
}

const INTERESTS = [
  "Coffee", "Hiking", "Pottery", "Photography", "Live music", "Books",
  "Cooking", "Travel", "Yoga", "Cycling", "Cinema", "Poetry",
  "Dancing", "Surfing", "Climbing", "Tennis", "Wine", "Plants",
  "Vinyl", "Board games", "Stand-up", "Festivals", "Art", "Long walks",
];

function PhotoStep({ urls, onUrls }: { urls: string[]; onUrls: (u: string[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || urls.length >= 6) return;
    try {
      const { url } = await api.uploadPhoto(file);
      onUrls([...urls, url]);
      toast.success("Photo uploaded");
    } catch {
      toast.error("Upload failed — try a smaller image");
    }
    e.target.value = "";
  };

  return (
    <div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 6 }).map((_, idx) => {
          const src = urls[idx];
          const filled = Boolean(src);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (!filled && urls.length === idx) inputRef.current?.click();
              }}
              className={`aspect-[3/4] rounded-2xl border-2 border-dashed transition flex items-center justify-center text-2xl overflow-hidden ${
                filled
                  ? "border-transparent shadow-soft p-0"
                  : urls.length === idx
                    ? "border-border hover:border-primary text-muted-foreground"
                    : "border-border/40 text-muted-foreground/40 cursor-default"
              }`}
            >
              {filled ? <img src={src} alt="" className="h-full w-full object-cover" /> : "+"}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Photo verification keeps things real. We'll guide you in seconds.</p>
    </div>
  );
}

function Input({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-2xl bg-card border border-border px-5 py-4 text-lg outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition"
    />
  );
}

function AgeStep({ s, set }: { s: State; set: (p: Partial<State>) => void }) {
  return (
    <div className="text-center">
      <div className="font-display text-7xl font-semibold text-gradient-warm">{s.age}</div>
      <input
        type="range" min={18} max={65}
        value={s.age}
        onChange={(e) => set({ age: Number(e.target.value) })}
        className="mt-6 w-full accent-primary"
      />
    </div>
  );
}

function Choice({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="grid gap-3">
      {options.map((o) => {
        const active = value === o;
        return (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            className={`text-left rounded-2xl px-5 py-4 border transition-all ${
              active
                ? "border-primary bg-accent shadow-soft scale-[1.01]"
                : "border-border bg-card hover:border-foreground/30"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-base">{o}</span>
              <span className={`size-5 rounded-full border-2 transition ${active ? "border-primary bg-primary" : "border-border"}`} />
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Multi({ value, onChange, options }: { value: string[]; onChange: (v: string[]) => void; options: string[] }) {
  const toggle = (o: string) =>
    onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => toggle(o)}
            className={`rounded-full px-4 py-2 text-sm border transition-all ${
              active
                ? "bg-foreground text-background border-foreground shadow-soft"
                : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/40"
            }`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Slider({ value, onChange, left, right }: { value: number; onChange: (v: number) => void; left: string; right: string }) {
  return (
    <div>
      <input
        type="range" min={0} max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
      <div className="mt-3 flex justify-between text-sm text-muted-foreground">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}
