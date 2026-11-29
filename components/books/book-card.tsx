import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { AvailabilityBadge } from "@/components/books/availability-badge";
import { BookCover } from "@/components/books/book-cover";
import { Badge } from "@/components/ui/badge";
import type { Book } from "@/lib/types";

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border/70 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_oklch(0.35_0.05_155/45%)] hover:ring-sage-300">
      <Link
        href={`/books/${book._id}`}
        className="relative block aspect-2/3 overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        aria-label={`View details for ${book.title}`}
      >
        <BookCover
          src={book.image}
          title={book.title}
          className="absolute inset-0 rounded-none"
          imageClassName="transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-linear-to-b from-black/35 to-transparent p-3 pb-8">
          <Badge className="border-transparent bg-background/90 text-foreground shadow-sm backdrop-blur">
            {book.category || "Uncategorized"}
          </Badge>
          <AvailabilityBadge
            availableCopies={book.availableCopies}
            className="border-transparent bg-background/90 shadow-sm backdrop-blur"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display line-clamp-2 text-lg leading-snug font-semibold text-foreground">
          <Link
            href={`/books/${book._id}`}
            className="underline-offset-4 transition-colors hover:text-primary"
          >
            {book.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
          by {book.author}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-xs text-muted-foreground">
            {book.availableCopies} of {book.totalCopies}{" "}
            {book.totalCopies === 1 ? "copy" : "copies"} available
          </span>
          <Link
            href={`/books/${book._id}`}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary outline-none focus-visible:underline"
          >
            Details
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
