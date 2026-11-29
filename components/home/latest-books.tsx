"use client";

import Link from "next/link";
import { ArrowRight, BookPlus, LibraryBig } from "lucide-react";

import { BookCard } from "@/components/books/book-card";
import { BookGridSkeleton } from "@/components/books/book-grid-skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { buttonVariants } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/use-api-query";
import { getBooks } from "@/lib/api";

function newestFirst(
  a: { createdAt: string },
  b: { createdAt: string }
): number {
  return (
    (new Date(b.createdAt).getTime() || 0) -
    (new Date(a.createdAt).getTime() || 0)
  );
}

export function LatestBooks() {
  const { data, error, isLoading, reload } = useApiQuery(getBooks);

  const latest = data ? [...data].sort(newestFirst).slice(0, 6) : [];

  return (
    <section
      id="new-arrivals"
      aria-labelledby="new-arrivals-heading"
      className="scroll-mt-28"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-sage-600 uppercase">
            <LibraryBig className="size-3.5" aria-hidden="true" />
            New on the shelves
          </p>
          <h2
            id="new-arrivals-heading"
            className="font-display mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Recently added to the nook
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Fresh arrivals from readers in the community. Borrow one, or add a
            favourite of your own.
          </p>
        </div>

        <Link
          href="/books"
          className={buttonVariants({
            variant: "outline",
            className: "w-fit rounded-full",
          })}
        >
          See all books
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8">
        {isLoading ? (
          <BookGridSkeleton count={6} />
        ) : error ? (
          <ErrorState
            title="The shelves could not be loaded"
            message={error}
            onRetry={reload}
          />
        ) : latest.length === 0 ? (
          <EmptyState
            icon={BookPlus}
            title="The shelves are waiting"
            description="No books have been added yet. Be the first reader to share a title with the community."
            action={
              <Link
                href="/add-book"
                className={buttonVariants({
                  className: "rounded-full",
                })}
              >
                Add the first book
                <ArrowRight aria-hidden="true" />
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
