import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AuthShell, Field } from "@/components/AuthShell";
import { useState } from "react";
import { api } from "@/services/api";
import { setToken, setUserId } from "@/lib/authSession";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <AuthShell
      title="Welcome back."
      subtitle="Sign in to pick up where you left off."
      altText="New here?"
      altLabel="Create an account"
      altLink="/signup"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setLoading(true);
          void api
            .login({ email, password })
            .then((res) => {
              setToken(res.token);
              setUserId(res.userId);
              toast.success("Signed in");
              nav({ to: "/discover" });
            })
            .catch(() => toast.error("Invalid email or password"))
            .finally(() => setLoading(false));
        }}
        className="space-y-4"
      >
        <Field label="Email" type="email" placeholder="you@vibe.co" value={email} onChange={setEmail} />
        <Field label="Password" type="password" placeholder="••••••••" value={password} onChange={setPassword} />
        <div className="text-right">
          <a href="#" className="text-xs text-muted-foreground hover:text-foreground">Forgot password?</a>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-foreground text-background py-3 text-sm font-medium hover:opacity-90 transition shadow-soft disabled:opacity-50"
        >
          Sign in
        </button>
      </form>
    </AuthShell>
  );
}
