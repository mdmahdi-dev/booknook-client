"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getSafeNextPath } from "@/lib/auth-redirect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { GoogleButton } from "@/components/auth/google-button";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = {
  name?: string;
  email?: string;
  image?: string;
  password?: string;
};

function validateImageUrl(value: string) {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "Photo URL must start with http:// or https://.";
    }
    return null;
  } catch {
    return "Enter a valid photo URL or leave it blank.";
  }
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const oauthError = searchParams.get("error");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loginHref =
    nextPath === "/"
      ? "/login"
      : `/login?next=${encodeURIComponent(nextPath)}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const errors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2) {
      errors.name = "Enter your name (at least 2 characters).";
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Enter a valid email address.";
    }

    const imageError = validateImageUrl(trimmedImage);
    if (imageError) {
      errors.image = imageError;
    }

    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    } else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
      errors.password =
        "Password must include at least one uppercase and one lowercase letter.";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
        image: trimmedImage || undefined,
      });

      if (error) {
        setIsLoading(false);
        setFormError(
          error.message || "Could not create your account. Please try again."
        );
        return;
      }

      const loginParams = new URLSearchParams({ registered: "1" });
      if (nextPath !== "/") {
        loginParams.set("next", nextPath);
      }

      router.push(`/login?${loginParams.toString()}`);
    } catch {
      setIsLoading(false);
      setFormError("Unable to create your account right now. Please try again.");
    }
  }

  return (
    <div className="space-y-5">
      {oauthError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {oauthError === "access_denied"
              ? "Google sign-up was cancelled."
              : "Google sign-up could not be completed. Please try again."}
          </p>
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="register-name">Name</Label>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={
              fieldErrors.name ? "register-name-error" : undefined
            }
            disabled={isLoading}
          />
          {fieldErrors.name ? (
            <p
              id="register-name-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "register-email-error" : undefined
            }
            disabled={isLoading}
          />
          {fieldErrors.email ? (
            <p
              id="register-email-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-image">
            Photo URL{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="register-image"
            name="image"
            type="url"
            autoComplete="photo"
            placeholder="https://example.com/avatar.jpg"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            aria-invalid={Boolean(fieldErrors.image)}
            aria-describedby={
              fieldErrors.image ? "register-image-error" : "register-image-hint"
            }
            disabled={isLoading}
          />
          {fieldErrors.image ? (
            <p
              id="register-image-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {fieldErrors.image}
            </p>
          ) : (
            <p
              id="register-image-hint"
              className="text-xs text-muted-foreground"
            >
              A link to a profile picture.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-password">Password</Label>
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password
                ? "register-password-error register-password-hint"
                : "register-password-hint"
            }
            disabled={isLoading}
          />
          {fieldErrors.password ? (
            <p
              id="register-password-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {fieldErrors.password}
            </p>
          ) : null}
          <p
            id="register-password-hint"
            className="text-xs text-muted-foreground"
          >
            At least 6 characters, including uppercase and lowercase letters.
          </p>
        </div>

        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>{formError}</p>
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : null}
          {isLoading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <div className="relative">
        <Separator />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-xs text-muted-foreground">
          or
        </span>
      </div>

      <GoogleButton
        callbackURL={nextPath}
        errorCallbackURL={
          nextPath === "/"
            ? "/register?error=google"
            : `/register?next=${encodeURIComponent(nextPath)}&error=google`
        }
        disabled={isLoading}
        onError={setFormError}
      />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
