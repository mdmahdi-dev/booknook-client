import type { Metadata } from "next";
import { Suspense } from "react";

import { BookGridSkeleton } from "@/components/books/book-grid-skeleton";
import { BooksExplorer } from "@/components/books/books-explorer";
import { PageHeader } from "@/components/common/page-header";

export const metadata: Metadata = {
  title: "All books",
  description:
    "Browse every book on the BookNook shelves. Search by title or author, filter by category, and borrow an available copy.",
};

export default function BooksPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageHeader
        eyebrow="The collection"
        title="All books"
        description="Every title shared by the BookNook community, in one calm, browsable place."
      />

      <Suspense
        fallback={
          <div className="mt-10">
            <BookGridSkeleton count={9} />
          </div>
        }
      >
        <BooksExplorer />
      </Suspense>
    </div>
  );
}
