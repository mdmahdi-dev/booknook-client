"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home } from "lucide-react";

import { ErrorState } from "@/components/common/error-state";
import { buttonVariants } from "@/components/ui/button";

/**
 * Route-level error boundary. The component is deliberately not named
 * `Error`: inside its own body a function declaration would shadow the
 * global `Error` class, breaking `error instanceof Error` narrowing.
 */
export default function RouteError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const message =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected error occurred while loading this page.";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-16 sm:px-6 sm:py-20">
      <ErrorState
        title="Something went wrong"
        message={message}
        onRetry={retry}
      />

      <Link
        href="/"
        className={`${buttonVariants({ variant: "outline", className: "mt-4 rounded-full" })}`}
      >
        <Home aria-hidden="true" />
        Back to Home
      </Link>
    </div>
  );
}
