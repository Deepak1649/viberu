import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AuthShell, Field } from "@/components/AuthShell";
import { useState } from "react";
import { api } from "@/services/api";
import { setToken, setUserId } from "@/lib/authSession";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({ component: SignUp });

function SignUp() {
  const nav = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <AuthShell
      title="Begin your vibe."
      subtitle="Five quiet minutes. We'll handle the rest."
      altText="Already on VibeRu?"
      altLabel="Sign in"
      altLink="/login"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setLoading(true);
          void api
            .signup({ email, password, displayName })
            .then((res) => {
              setToken(res.token);
              setUserId(res.userId);
              toast.success("Account ready");
              nav({ to: "/onboarding" });
            })
            .catch((err: { response?: { data?: { error?: string } } }) => {
              toast.error(err.response?.data?.error ?? "Couldn't create account");
            })
            .finally(() => setLoading(false));
        }}
        className="space-y-4"
      >
        <Field label="Your name" placeholder="What should we call you?" value={displayName} onChange={setDisplayName} />
        <Field label="Email" type="email" placeholder="you@vibe.co" value={email} onChange={setEmail} />
        <Field label="Password" type="password" placeholder="At least 8 characters" value={password} onChange={setPassword} />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-foreground text-background py-3 text-sm font-medium hover:opacity-90 transition shadow-soft disabled:opacity-50"
        >
          Create account
        </button>
        <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
          By continuing you agree to our Terms and acknowledge our Privacy Policy.
        </p>
      </form>
    </AuthShell>
  );
}
