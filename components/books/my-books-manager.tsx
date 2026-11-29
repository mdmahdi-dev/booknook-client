"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookPlus, CalendarDays, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AvailabilityBadge } from "@/components/books/availability-badge";
import { BookCover } from "@/components/books/book-cover";
import { BookForm, type BookFormValues } from "@/components/books/book-form";
import { BookGridSkeleton } from "@/components/books/book-grid-skeleton";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiQuery } from "@/hooks/use-api-query";
import { deleteBook, getBooks, updateBook } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Book } from "@/lib/types";

function newestFirst(a: Book, b: Book): number {
  return (
    (new Date(b.createdAt).getTime() || 0) -
    (new Date(a.createdAt).getTime() || 0)
  );
}

/**
 * The reader's own shelf: fetched from `GET /api/books` and filtered by the
 * verified session email (the API enforces the same rule on PATCH/DELETE).
 */
export function MyBooksManager({
  viewer,
}: {
  viewer: { name: string; email: string };
}) {
  const { data, error, isLoading, reload } = useApiQuery(getBooks);

  const [editing, setEditing] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const mine = useMemo(() => {
    const email = viewer.email.trim().toLowerCase();

    return (data ?? [])
      .filter(
        (book) => book.addedByEmail?.trim().toLowerCase() === email
      )
      .sort(newestFirst);
  }, [data, viewer.email]);

  async function handleUpdate(values: BookFormValues) {
    if (!editing) {
      return;
    }

    const updated = await updateBook(editing._id, values);

    toast.success(`“${updated.title}” was updated.`, {
      description: "Your changes are live on the shelf.",
    });

    setEditing(null);
    reload();
  }

  async function handleDelete() {
    if (!deleting) {
      return;
    }

    setIsDeleting(true);

    try {
      await deleteBook(deleting._id);
      setDeleting(null);
      toast.success(`“${deleting.title}” was removed from the shelf.`);
      reload();
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this book."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="mt-8">
      {isLoading ? (
        <BookGridSkeleton count={6} />
      ) : error ? (
        <ErrorState
          title="We couldn't load your books"
          message={error}
          onRetry={reload}
        />
      ) : mine.length === 0 ? (
        <EmptyState
          icon={BookPlus}
          title="You haven't added a book yet"
          description="Every title you share lives here, where you can update its details or take it off the shelf."
          action={
            <Link
              href="/add-book"
              className={buttonVariants({ className: "rounded-full" })}
            >
              Add your first book
            </Link>
          }
        />
      ) : (
        <>
          <p
            aria-live="polite"
            className="mb-4 text-sm text-muted-foreground"
          >
            {mine.length} {mine.length === 1 ? "book" : "books"} added by you
          </p>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {mine.map((book) => (
              <article
                key={book._id}
                className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row"
              >
                <Link
                  href={`/books/${book._id}`}
                  aria-label={`View details for ${book.title}`}
                  className="block w-24 shrink-0 self-start sm:w-20"
                >
                  <BookCover
                    src={book.image}
                    title={book.title}
                    className="aspect-2/3 w-full"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display line-clamp-2 text-base leading-snug font-semibold text-foreground">
                        {book.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                        by {book.author}
                      </p>
                    </div>
                    <AvailabilityBadge
                      availableCopies={book.availableCopies}
                      className="shrink-0"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                    <Badge
                      variant="outline"
                      className="border-sage-200 bg-sage-50 text-sage-700"
                    >
                      {book.category || "Uncategorized"}
                    </Badge>
                    <span>
                      {book.availableCopies} of {book.totalCopies} available
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" aria-hidden="true" />
                      Added {formatDate(book.createdAt)}
                    </span>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditing(book)}
                    >
                      <Pencil aria-hidden="true" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleting(book)}
                    >
                      <Trash2 aria-hidden="true" />
                      Delete
                    </Button>
                    <Link
                      href={`/books/${book._id}`}
                      className={`${buttonVariants({
                        variant: "ghost",
                        size: "sm",
                      })} ml-auto`}
                    >
                      View
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null);
          }
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
          {editing ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">
                  Edit book
                </DialogTitle>
                <DialogDescription>
                  Update the details readers see on the shelf. Copy counts are
                  managed by the library, not edited by hand.
                </DialogDescription>
              </DialogHeader>

              <BookForm
                key={editing._id}
                mode="edit"
                initialValues={{
                  title: editing.title,
                  author: editing.author,
                  category: editing.category,
                  image: editing.image,
                  description: editing.description,
                  totalCopies: editing.totalCopies,
                }}
                submitLabel="Save changes"
                submittingLabel="Saving..."
                onSubmit={handleUpdate}
                onCancel={() => setEditing(null)}
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleting(null);
          }
        }}
        title="Remove this book?"
        description={`“${deleting?.title ?? ""}” will be taken off the shelf for every reader. This cannot be undone.`}
        confirmLabel="Remove book"
        cancelLabel="Keep it"
        tone="destructive"
        icon={Trash2}
        isPending={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
