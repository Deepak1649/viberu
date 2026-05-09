import { Link } from "@tanstack/react-router";
import type { Profile } from "@/types/profile";
import { api } from "@/services/api";
import { toast } from "sonner";

export function ProfileCard({ p, featured }: { p: Profile; featured?: boolean }) {
  return (
    <Link
      to="/profile/$id"
      params={{ id: p.id }}
      className={`group relative block rounded-3xl overflow-hidden bg-card border border-border shadow-soft hover:shadow-card transition-all duration-500 ${
        featured ? "md:col-span-2 md:row-span-2" : ""
      }`}
    >
      <div className={`relative ${featured ? "aspect-[5/6]" : "aspect-[4/5]"} overflow-hidden`}>
        <img
          src={p.photos[0]}
          alt={p.name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <div className="glass-strong rounded-full px-3 py-1.5 text-xs font-medium flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-gradient-warm" />
            {p.compatibility}% match
          </div>
          {p.verified && (
            <div className="glass-strong rounded-full size-8 flex items-center justify-center text-xs" title="Verified">✓</div>
          )}
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
          <div className="flex items-baseline gap-2">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold">{p.name}</h3>
            <span className="text-white/80">{p.age}</span>
            {p.online && <span className="ml-auto flex items-center gap-1 text-[10px] uppercase tracking-wider">
              <span className="size-1.5 rounded-full bg-emerald-400" />Online</span>}
          </div>
          <div className="text-xs text-white/75 mt-0.5">{p.neighborhood} · {p.distanceKm.toFixed(1)} km away</div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.vibeTags.slice(0, 2).map((t) => (
              <span key={t} className="rounded-full bg-white/20 backdrop-blur px-2.5 py-1 text-[11px]">{t}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="p-5">
        <p className="text-sm text-muted-foreground line-clamp-2">{p.whyMatch}</p>
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={(e) => {
              e.preventDefault();
              void api
                .likeUser(p.id)
                .then((out) => {
                  toast.success(out.matched ? "It's a match!" : "Sent your vibe");
                })
                .catch(() => toast.error("Couldn't send like"));
            }}
            className="flex-1 rounded-full bg-foreground text-background py-2.5 text-sm font-medium hover:opacity-90 transition"
          >
            Like
          </button>
          <button onClick={(e) => e.preventDefault()} className="rounded-full size-10 bg-muted hover:bg-accent transition flex items-center justify-center" aria-label="Save">☆</button>
          <button onClick={(e) => e.preventDefault()} className="rounded-full size-10 bg-muted hover:bg-accent transition flex items-center justify-center" aria-label="Pass">↪</button>
        </div>
      </div>
    </Link>
  );
}
