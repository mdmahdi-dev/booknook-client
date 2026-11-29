"use client";

import { useState } from "react";
import Link from "next/link";
import { BookX, CalendarDays, LibraryBig, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { BookCover } from "@/components/books/book-cover";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api-query";
import { getBorrows, returnBorrow } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Borrow } from "@/lib/types";

function BorrowsSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4"
        >
          <Skeleton className="h-24 w-16 shrink-0 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="h-7 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/**
 * Borrowing history for the signed-in reader. The API already scopes
 * `GET /api/borrows` to the JWT owner, so no client-side filtering is needed.
 */
export function MyBorrowsManager() {
  const { data, error, isLoading, reload } = useApiQuery(getBorrows);

  const [returning, setReturning] = useState<Borrow | null>(null);
  const [isReturning, setIsReturning] = useState(false);

  const borrows = data ?? [];

  async function handleReturn() {
    if (!returning) {
      return;
    }

    setIsReturning(true);

    try {
      await returnBorrow(returning._id);
      setReturning(null);
      toast.success(`You returned “${returning.bookTitle}”.`, {
        description: "Thanks for keeping the shelf accurate.",
      });
      reload();
    } catch (returnError) {
      toast.error(
        returnError instanceof Error
          ? returnError.message
          : "Could not return this book."
      );
    } finally {
      setIsReturning(false);
    }
  }

  if (isLoading) {
    return <BorrowsSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="We couldn't load your borrows"
        message={error}
        onRetry={reload}
      />
    );
  }

  if (borrows.length === 0) {
    return (
      <EmptyState
        icon={LibraryBig}
        title="No borrows yet"
        description="Books you borrow will appear here with their borrow and return dates, ready to be handed back when you finish."
        action={
          <Link
            href="/books"
            className={buttonVariants({ className: "rounded-full" })}
          >
            Browse the collection
          </Link>
        }
      />
    );
  }

  const activeCount = borrows.filter((borrow) => !borrow.returnDate).length;

  return (
    <div>
      <p aria-live="polite" className="mb-4 text-sm text-muted-foreground">
        {borrows.length} {borrows.length === 1 ? "borrow" : "borrows"} on record
        {activeCount > 0 ? ` · ${activeCount} out on your shelf` : ""}
      </p>

      <ul className="space-y-3">
        {borrows.map((borrow) => {
          const isActive = !borrow.returnDate;

          return (
            <li
              key={borrow._id}
              className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/books/${borrow.bookId}`}
                aria-label={`View details for ${borrow.bookTitle}`}
                className="block w-16 shrink-0 self-start sm:self-auto"
              >
                <BookCover
                  src={borrow.bookImage}
                  title={borrow.bookTitle}
                  className="aspect-2/3 w-16"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display line-clamp-2 text-base leading-snug font-semibold text-foreground">
                    {borrow.bookTitle}
                  </h3>
                  <Badge
                    variant="outline"
                    className={
                      isActive
                        ? "border-sage-200 bg-sage-50 text-sage-700"
                        : "border-transparent bg-muted text-muted-foreground"
                    }
                  >
                    {isActive ? "Out on loan" : "Returned"}
                  </Badge>
                </div>

                <div className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                    Borrowed {formatDate(borrow.borrowDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
                    {borrow.returnDate
                      ? `Returned ${formatDate(borrow.returnDate)}`
                      : "Return date: when you return it"}
                  </span>
                </div>
              </div>

              <div className="shrink-0 sm:self-center">
                {isActive ? (
                  <Button
                    size="sm"
                    className="rounded-full"
                    onClick={() => setReturning(borrow)}
                  >
                    <RotateCcw aria-hidden="true" />
                    Return book
                  </Button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <BookX className="size-3.5" aria-hidden="true" />
                    Back on the shelf
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={returning !== null}
        onOpenChange={(open) => {
          if (!open && !isReturning) {
            setReturning(null);
          }
        }}
        title="Return this book?"
        description={`“${returning?.bookTitle ?? ""}” will be marked as returned and its copy goes back to the shelf for the next reader.`}
        confirmLabel="Return book"
        cancelLabel="Keep it a while"
        icon={RotateCcw}
        isPending={isReturning}
        onConfirm={handleReturn}
      />
    </div>
  );
}
