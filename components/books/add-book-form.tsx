"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { BookForm, type BookFormValues } from "@/components/books/book-form";
import { createBook } from "@/lib/api";

/**
 * Create form for `/add-book`. Validation and cover upload live in BookForm;
 * this wrapper only posts the result and redirects to the reader's shelf.
 */
export function AddBookForm({
  viewer,
}: {
  viewer: { name: string; email: string };
}) {
  const router = useRouter();

  async function handleSubmit(values: BookFormValues) {
    const book = await createBook(values);

    toast.success(`“${book.title}” is on the shelf.`, {
      description: "Readers can find it under All Books right away.",
    });

    router.push("/my-books");
    router.refresh();
  }

  return (
    <BookForm
      mode="create"
      viewer={viewer}
      submitLabel="Add to the library"
      submittingLabel="Publishing..."
      onSubmit={handleSubmit}
    />
  );
}
