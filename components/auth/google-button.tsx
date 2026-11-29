"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

type GoogleButtonProps = {
  callbackURL: string;
  errorCallbackURL: string;
  disabled?: boolean;
  onError: (message: string) => void;
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.38a4.6 4.6 0 0 1-2 3.02v2.53h3.24c1.9-1.75 2.98-4.32 2.98-7.39Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.62-2.38l-3.24-2.53c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.6A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.41 13.93a6 6 0 0 1 0-3.84V7.48H3.06a10 10 0 0 0 0 9.03l3.35-2.58Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.65 9.65 0 0 0 12 2a10 10 0 0 0-8.94 5.48l3.35 2.61C7.2 7.72 9.4 5.95 12 5.95Z"
      />
    </svg>
  );
}

/** Turns Better Auth's OAuth error payloads into an actionable message. */
function describeGoogleError(error: { code?: string; message?: string }) {
  const message = error.message ?? "";
  const code = error.code ?? "";

  if (code === "PROVIDER_NOT_FOUND" || /provider not found/i.test(message)) {
    return "Google sign-in isn't configured on the server yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local, then restart the app.";
  }

  if (code === "INVALID_TOKEN" || /invalid_client|invalid request/i.test(message)) {
    return "Google rejected the sign-in request. Check the OAuth client credentials and redirect URI in Google Cloud Console.";
  }

  if (/access_denied|consent/i.test(message)) {
    return "Google sign-in was cancelled.";
  }

  return (
    message || "Google sign-in is unavailable. Check the OAuth configuration."
  );
}

export function GoogleButton({
  callbackURL,
  errorCallbackURL,
  disabled,
  onError,
}: GoogleButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleGoogleSignIn() {
    setIsLoading(true);

    try {
      const { data, error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        errorCallbackURL,
      });

      if (error) {
        setIsLoading(false);
        onError(describeGoogleError(error));
        return;
      }

      // On success Better Auth's client SDK redirects to Google itself; only
      // drop the spinner if there was nothing to redirect to.
      if (!data?.redirect || !data.url) {
        setIsLoading(false);
      }
    } catch {
      setIsLoading(false);
      onError("Google sign-in failed. Please try again.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={disabled || isLoading}
      onClick={handleGoogleSignIn}
    >
      {isLoading ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <GoogleIcon />
      )}
      {isLoading ? "Connecting to Google..." : "Continue with Google"}
    </Button>
  );
}
