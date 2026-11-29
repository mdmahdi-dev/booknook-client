import type { Metadata } from "next";
import Link from "next/link";
import { BookX, Home, LibraryBig } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for is not on this shelf.",
};

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center sm:py-28">
      <span className="grid size-14 place-items-center rounded-2xl bg-sage-100 text-primary">
        <BookX className="size-6" aria-hidden="true" />
      </span>

      <p className="font-display mt-6 text-6xl leading-none font-semibold tracking-tight text-foreground sm:text-7xl">
        404
      </p>

      <h1 className="font-display mt-4 text-2xl font-semibold text-foreground sm:text-3xl">
        This page slipped off the shelf
      </h1>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        We couldn’t find the page you were looking for. It may have been
        moved, renamed, or never shelved at all.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={buttonVariants({ className: "rounded-full" })}
        >
          <Home aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          href="/books"
          className={buttonVariants({ variant: "outline", className: "rounded-full" })}
        >
          <LibraryBig aria-hidden="true" />
          Browse all books
        </Link>
      </div>
    </div>
  );
}
