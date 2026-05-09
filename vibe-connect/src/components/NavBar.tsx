import { Link, useLocation } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { useTheme } from "@/lib/theme";

const NAV = [
  { to: "/discover", label: "Discover" },
  { to: "/matches", label: "Matches" },
  { to: "/chat", label: "Chats" },
  { to: "/settings", label: "You" },
];

export function NavBar() {
  const loc = useLocation();
  const { theme, toggle } = useTheme();
  const hideOn = ["/", "/login", "/signup", "/onboarding", "/vibe-result"];
  if (hideOn.includes(loc.pathname)) return null;

  return (
    <>
      {/* Desktop top nav */}
      <header className="hidden md:block sticky top-4 z-40 px-6">
        <div className="mx-auto max-w-6xl glass rounded-full px-5 py-2.5 flex items-center justify-between shadow-soft">
          <Link to="/discover" className="flex items-center gap-2">
            <Logo size={28} />
            <span className="font-display text-lg font-semibold tracking-tight">VibeRu</span>
          </Link>
          <nav className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = loc.pathname.startsWith(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                    active
                      ? "bg-foreground text-background shadow-soft"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <button
            onClick={toggle}
            className="size-9 rounded-full bg-muted hover:bg-accent transition flex items-center justify-center text-base"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? "☾" : "☀"}
          </button>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-40 glass rounded-full px-2 py-2 flex items-center justify-around shadow-card">
        {NAV.map((n) => {
          const active = loc.pathname.startsWith(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              className={`flex-1 text-center text-xs py-2 rounded-full transition-all ${
                active ? "bg-foreground text-background" : "text-muted-foreground"
              }`}
            >
              {n.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
