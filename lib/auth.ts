import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";

import { getDb, mongoClient } from "@/lib/mongodb";

const baseURL = (
  process.env.BETTER_AUTH_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const appOrigin = (() => {
  try {
    return new URL(baseURL).origin;
  } catch {
    return baseURL;
  }
})();

const trustedOrigins = Array.from(
  new Set([
    baseURL,
    appOrigin,
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:3000", "http://127.0.0.1:3000"]
      : []),
  ])
);

const googleClientId = readSecretEnv("GOOGLE_CLIENT_ID");
const googleClientSecret = readSecretEnv("GOOGLE_CLIENT_SECRET");

/**
 * Reads an env var the way credentials are actually pasted: trimmed, with any
 * surrounding quotes removed. Returns "" when unset so callers can test truthiness.
 */
function readSecretEnv(name: string): string {
  const raw = process.env[name];
  if (!raw) {
    return "";
  }

  const trimmed = raw.trim();
  const unwrapped = trimmed.match(/^(["'])(.*)\1$/);

  return (unwrapped ? unwrapped[2] : trimmed).trim();
}

/** True only when both Google credentials are actually set; drives the guard below. */
const googleEnabled = Boolean(googleClientId && googleClientSecret);

if (!googleEnabled && process.env.NODE_ENV !== "test") {
  // Keep this visible in dev/start logs so "Provider not found" is diagnosable.
  console.warn(
    "[auth] Google sign-in is disabled: GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are not set in .env.local."
  );
}

const GOOGLE_NOT_CONFIGURED_MESSAGE =
  "Google sign-in is not configured on this server. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local, then restart the app.";

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
      requireLocalEmailVerified: false,
    },
  },

  database: mongodbAdapter(getDb(), { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    // Registration must send the user to the login page, so don't create a
    // session as part of sign-up.
    autoSignIn: false,
  },
  socialProviders: {
    // Canonical Better Auth config:
    //   google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! }
    // read through readSecretEnv() above so pasted whitespace/quotes can't
    // silently break the provider. Registered unconditionally, as required.
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-in/social") {
        // The provider is registered unconditionally, so an empty clientId would
        // otherwise bounce users to Google's own "Invalid client" page. Answer
        // with a message that says what to fix instead.
        if (ctx.body?.provider === "google" && !googleEnabled) {
          throw new APIError("NOT_FOUND", {
            code: "PROVIDER_NOT_FOUND",
            message: GOOGLE_NOT_CONFIGURED_MESSAGE,
          });
        }

        return;
      }

      if (ctx.path !== "/sign-up/email") {
        return;
      }

      const password =
        typeof ctx.body?.password === "string" ? ctx.body.password : "";

      if (!password) {
        return;
      }

      if (!/[a-z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must include at least one lowercase letter.",
        });
      }

      if (!/[A-Z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must include at least one uppercase letter.",
        });
      }
    }),
  },
  plugins: [
    jwt({
      jwt: {
        // The sibling Express backend verifies against these values when its
        // JWT_ISSUER / JWT_AUDIENCE checks are enabled.
        issuer: appOrigin,
        audience: appOrigin,
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
        }),
      },
    }),
    // Must be the last plugin so server-side auth calls can set cookies.
    nextCookies(),
  ],
});
