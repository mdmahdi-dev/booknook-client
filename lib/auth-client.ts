import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// No baseURL on purpose: the client posts to the Next.js origin it is served
// from, which must match BETTER_AUTH_URL (the server's `baseURL` in lib/auth.ts)
// so the OAuth callback `${baseURL}/api/auth/callback/google` lands on this app.
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

/** Retrieve the current Better Auth session from the client. */
export async function getSession() {
  return authClient.getSession();
}

/**
 * Retrieve a short-lived, JWKS-verifiable JWT for the Express API.
 * Send it as `Authorization: Bearer <token>`; never hand-build a token.
 */
export async function getJwtToken(): Promise<string | null> {
  const { data, error } = await authClient.token();

  if (error) {
    throw new Error(error.message || "Could not retrieve an auth token.");
  }

  return data?.token ?? null;
}

/** End the current session. */
export async function logout() {
  const { error } = await authClient.signOut();

  if (error) {
    throw new Error(error.message || "Could not sign out.");
  }
}
