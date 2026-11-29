"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookX,
  CalendarDays,
  CheckCircle2,
  LibraryBig,
  Loader2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { AvailabilityBadge } from "@/components/books/availability-badge";
import { BookCover } from "@/components/books/book-cover";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError, borrowBook, getBook } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ApiViewer } from "@/lib/types";
import { useApiQuery } from "@/hooks/use-api-query";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "B";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function BookDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-4 w-24" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[340px_1fr] xl:grid-cols-[380px_1fr]">
        <div className="space-y-5">
          <Skeleton className="aspect-2/3 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="mt-6 h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="mt-8 h-40 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-muted/30 px-3 py-2.5">
      <dt className="text-[0.65rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 truncate text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}

export function BookDetail({
  bookId,
  viewer,
}: {
  bookId: string;
  viewer: ApiViewer;
}) {
  const router = useRouter();
  const {
    data: book,
    error,
    errorStatus,
    isLoading,
    reload,
  } = useApiQuery(() => getBook(bookId));

  const [borrowOpen, setBorrowOpen] = useState(false);
  const [isBorrowing, setIsBorrowing] = useState(false);

  const notFound = errorStatus === 404;
  const isUnavailable = (book?.availableCopies ?? 0) === 0;

  async function handleBorrow() {
    if (!book) {
      return;
    }

    setIsBorrowing(true);

    try {
      await borrowBook(book._id);
      setBorrowOpen(false);
      toast.success(`You borrowed “${book.title}”.`, {
        description: "Find it any time under My Borrows.",
      });
      reload();
      router.refresh();
    } catch (borrowError) {
      const message =
        borrowError instanceof Error
          ? borrowError.message
          : "Could not borrow this book.";

      if (isApiError(borrowError) && borrowError.status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/books/${bookId}`)}`);
      }

      toast.error(message);
    } finally {
      setIsBorrowing(false);
    }
  }

  if (isLoading) {
    return <BookDetailSkeleton />;
  }

  if (notFound) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={BookX}
          title="This book is not on the shelf"
          description="The title may have been removed by the reader who shared it. Head back to the collection to find something else."
          action={
            <Link href="/books" className={buttonVariants({ className: "rounded-full" })}>
              <ArrowLeft aria-hidden="true" />
              Back to all books
            </Link>
          }
        />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="We couldn't open this book"
          message={error ?? "The book details are unavailable right now."}
          onRetry={reload}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
      <Link
        href="/books"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All books
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[340px_1fr] xl:grid-cols-[380px_1fr] xl:gap-14">
        <div className="space-y-5">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-x-6 -bottom-3 h-8 rounded-full bg-primary/20 blur-xl"
            />
            <BookCover
              src={book.image}
              title={book.title}
              priority
              className="relative aspect-2/3 w-full rounded-2xl shadow-[0_30px_60px_-30px_oklch(0.3_0.05_155/70%)] ring-1 ring-border/60"
            />
          </div>

          <div className="rounded-2xl bg-card p-5 ring-1 ring-border/70">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-foreground">
                Availability
              </span>
              <AvailabilityBadge
                availableCopies={book.availableCopies}
                showCount
              />
            </div>

            <Separator className="my-4" />

            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-xs text-muted-foreground">Total copies</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground">
                  {book.totalCopies}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  Available copies
                </dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground">
                  {book.availableCopies}
                </dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="mt-5 h-11 w-full rounded-full"
              disabled={isUnavailable}
              onClick={() => setBorrowOpen(true)}
            >
              <LibraryBig aria-hidden="true" />
              {isUnavailable ? "Not Available" : "Borrow this book"}
            </Button>

            <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">
              {isUnavailable
                ? "Every copy is currently out. Check back after a reader returns one."
                : "Free to borrow. Return it any time from My Borrows."}
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-sage-200 bg-sage-50 font-medium text-sage-700"
            >
              {book.category || "Uncategorized"}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Added {formatDate(book.createdAt)}
            </span>
          </div>

          <h1 className="font-display mt-4 text-3xl leading-[1.08] font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {book.title}
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            by <span className="font-medium text-foreground">{book.author}</span>
          </p>

          <section className="mt-8" aria-labelledby="about-book-heading">
            <h2
              id="about-book-heading"
              className="font-display text-xl font-semibold text-foreground"
            >
              About this book
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed whitespace-pre-line text-muted-foreground sm:text-[0.95rem]">
              {book.description ||
                "No description has been added for this title yet. Borrow it and discover it for yourself."}
            </p>
          </section>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <DetailField label="Category" value={book.category || "Uncategorized"} />
            <DetailField
              label="Copies"
              value={`${book.availableCopies} available of ${book.totalCopies}`}
            />
            <DetailField label="Added by" value={book.addedByName || "A BookNook reader"} />
            <DetailField label="Added on" value={formatDate(book.createdAt)} />
          </div>

          <div className="mt-8 rounded-2xl border border-border/70 bg-sage-50/70 p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {initials(book.addedByName || book.addedByEmail || "B")}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Shared by {book.addedByName || "a BookNook reader"}
                </p>
                {book.addedByEmail ? (
                  <a
                    href={`mailto:${book.addedByEmail}`}
                    className="mt-0.5 block truncate text-xs text-muted-foreground underline-offset-4 hover:underline"
                  >
                    {book.addedByEmail}
                  </a>
                ) : null}
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  This copy belongs to a fellow reader. Treat it kindly and
                  return it when you are finished.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-xl border border-sage-200 bg-card px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0 text-sage-500"
              aria-hidden="true"
            />
            Availability updates automatically when a book is borrowed or
            returned. You never need to change the count yourself.
          </div>
        </div>
      </div>

      <Dialog
        open={borrowOpen}
        onOpenChange={(open) => {
          if (!isBorrowing) {
            setBorrowOpen(open);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Borrow this book
            </DialogTitle>
            <DialogDescription>
              Confirm the details below. The copy will be reserved for you
              immediately.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-3 rounded-xl border border-border/70 bg-muted/30 p-3">
            <BookCover
              src={book.image}
              title={book.title}
              className="h-24 w-16 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-display line-clamp-2 text-base font-semibold text-foreground">
                {book.title}
              </p>
              <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                by {book.author}
              </p>
              <Badge
                variant="outline"
                className="mt-2 border-sage-200 bg-sage-50 text-sage-700"
              >
                {book.category || "Uncategorized"}
              </Badge>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <DetailField label="Your name" value={viewer.name} />
            <DetailField label="Email" value={viewer.email} />
            <DetailField label="Borrow date" value={formatDate(new Date())} />
            <DetailField label="Return date" value="When you return it" />
          </div>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <UserRound className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Borrowing is recorded against the signed-in account, so the
            library can keep the shelf accurate.
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setBorrowOpen(false)}
              disabled={isBorrowing}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleBorrow}
              disabled={isBorrowing || isUnavailable}
            >
              {isBorrowing ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : null}
              {isBorrowing ? "Borrowing..." : "Confirm borrow"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
