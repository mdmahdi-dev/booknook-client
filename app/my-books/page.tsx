import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { MyBooksManager } from "@/components/books/my-books-manager";
import { PageHeader } from "@/components/common/page-header";
import { BookGridSkeleton } from "@/components/books/book-grid-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "My books",
  description:
    "Manage the books you have shared with BookNook — edit their details or take them off the shelf.",
};

async function MyBooksContent() {
  const session = await requireSession("/my-books");

  return (
    <MyBooksManager
      viewer={{
        name: session.user.name,
        email: session.user.email,
      }}
    />
  );
}

export default function MyBooksPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageHeader
        eyebrow="Your shelf"
        title="My books"
        description="Everything you have shared with BookNook, in one place. Edit a title or retire it whenever you like."
        actions={
          <Link
            href="/add-book"
            className={buttonVariants({ className: "rounded-full" })}
          >
            Add a book
          </Link>
        }
      />

      <Suspense fallback={<BookGridSkeleton count={6} className="mt-8" />}>
        <MyBooksContent />
      </Suspense>
    </div>
  );
}
