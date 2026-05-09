import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useTheme } from "@/lib/theme";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";
import { clearToken } from "@/lib/authSession";
import { requireSession } from "@/lib/authGuard";

export const Route = createFileRoute("/settings")({
  beforeLoad: () => requireSession(),
  component: Settings,
});

type Me = {
  userId: string;
  email: string;
  phone: string | null;
  profile: {
    displayName: string;
    age: number;
    vibeLabel: string | null;
    verified: boolean;
    photos: string[];
  };
  preferences: {
    notifyMatches: boolean;
    notifyMessages: boolean;
    messagePreviews: boolean;
    showOnDiscover: boolean;
  } | null;
};

function Settings() {
  const { theme, toggle } = useTheme();
  const nav = useNavigate();
  const qc = useQueryClient();

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => api.getMe() as Promise<Me>,
  });

  const patchPrefs = useMutation({
    mutationFn: (body: Partial<{
      notifyMatches: boolean;
      notifyMessages: boolean;
      messagePreviews: boolean;
      showOnDiscover: boolean;
    }>) => api.patchPreferences(body),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["me"] }),
  });

  const me = meQuery.data;
  const prefs = me?.preferences;

  if (meQuery.isPending || !me) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm">
        Loading…
      </div>
    );
  }

  const photoGrid = [...me.profile.photos, "", "", ""].slice(0, 6);

  return (
    <div className="min-h-screen bg-background pt-24 md:pt-28 pb-32 md:pb-16 px-4 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-3xl bg-gradient-warm p-1 shadow-glow">
          <div className="rounded-[calc(theme(borderRadius.3xl)-4px)] bg-card p-6 flex items-center gap-5">
            <div className="size-20 rounded-2xl overflow-hidden shadow-soft">
              <img src={me.profile.photos[0] ?? "https://placehold.co/200/eaddcf/4a3728?text=VibeRu"} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="font-display text-2xl font-semibold">{me.profile.displayName}, {me.profile.age}</div>
              <div className="text-sm text-muted-foreground">
                {me.profile.vibeLabel ?? "Complete onboarding"} {me.profile.verified ? "· Verified ✓" : ""}
              </div>
              <Link to="/onboarding" className="mt-2 inline-block text-xs text-primary hover:underline">Edit profile →</Link>
            </div>
          </div>
        </div>

        <Card title="Your photos">
          <div className="grid grid-cols-3 gap-2">
            {photoGrid.map((src, i) => (
              <div key={i} className="aspect-[3/4] rounded-2xl overflow-hidden bg-muted border border-border flex items-center justify-center text-muted-foreground">
                {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : "+"}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Preferences">
          <Toggle label="Dark mode" hint="Easier on the eyes after dark." active={theme === "dark"} onClick={toggle} />
          <Toggle
            label="New match notifications"
            hint="Get pinged when there's mutual energy."
            active={prefs?.notifyMatches ?? true}
            onClick={() => patchPrefs.mutate({ notifyMatches: !(prefs?.notifyMatches ?? true) })}
          />
          <Toggle
            label="Message previews"
            hint="Show preview text on lock screen."
            active={prefs?.messagePreviews ?? false}
            onClick={() => patchPrefs.mutate({ messagePreviews: !(prefs?.messagePreviews ?? false) })}
          />
          <Toggle
            label="Show me on VibeRu"
            hint="Pause your profile any time."
            active={prefs?.showOnDiscover ?? true}
            onClick={() => patchPrefs.mutate({ showOnDiscover: !(prefs?.showOnDiscover ?? true) })}
          />
        </Card>

        <Card title="Privacy">
          <Row label="Who can see my profile" value="Matches & people I like" />
          <Row label="Block screenshots in chat" value="On" />
          <Row label="Share location" value="Approximate" />
        </Card>

        <div className="rounded-3xl bg-gradient-warm p-1 shadow-glow">
          <div className="rounded-[calc(theme(borderRadius.3xl)-4px)] bg-card p-6 noise relative">
            <div className="text-xs uppercase tracking-[0.2em] text-primary font-medium">VibeRu+</div>
            <h3 className="mt-2 font-display text-2xl font-semibold">Go deeper.</h3>
            <p className="mt-1 text-sm text-muted-foreground">Voice intros, unlimited matches, and full compatibility insight.</p>
            <button type="button" className="mt-4 rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-medium hover:opacity-90 transition shadow-soft">Upgrade — ₹399/mo</button>
          </div>
        </div>

        <Card title="Account">
          <Row label="Email" value={me.email} />
          <Row label="Phone" value={me.phone ?? "—"} />
          <button
            type="button"
            className="w-full text-left text-sm text-destructive hover:underline mt-2"
            onClick={() => {
              clearToken();
              nav({ to: "/login" });
            }}
          >
            Sign out
          </button>
        </Card>

        <div className="text-center text-xs text-muted-foreground py-6">
          VibeRu beta · made with care
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-card border border-border p-6 shadow-soft">
      <h2 className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-4">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Toggle({ label, hint, active, onClick }: { label: string; hint: string; active: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="w-full flex items-center justify-between gap-4 py-2 text-left">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{hint}</div>
      </div>
      <span className={`relative w-11 h-6 rounded-full transition ${active ? "bg-gradient-warm" : "bg-muted"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow-soft transition-all ${active ? "left-[22px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <span className="text-sm">{label}</span>
      <span className="text-sm text-muted-foreground">{value}</span>
    </div>
  );
}
