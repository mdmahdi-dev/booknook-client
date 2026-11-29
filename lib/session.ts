import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export type AuthSession = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

/** Validate the session on the server. Never trust the cookie alone. */
export async function getSession(): Promise<AuthSession | null> {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Require a validated session for a protected page or server operation.
 * Redirects to login and preserves the requested path.
 */
export async function requireSession(
  callbackURL: string
): Promise<AuthSession> {
  const session = await getSession();

  if (!session) {
    redirect(`/login?next=${encodeURIComponent(callbackURL)}`);
  }

  return session;
}
