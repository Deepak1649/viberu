import { redirect } from "@tanstack/react-router";
import { getToken } from "@/lib/authSession";

/** Skip guard during SSR so HTML shells render; client navigations enforce auth. */
export function requireSession(): void {
  if (typeof window === "undefined") return;
  if (!getToken()) throw redirect({ to: "/login" });
}
