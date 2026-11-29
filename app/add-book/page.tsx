import type { Metadata } from "next";
import { Suspense } from "react";

import { AddBookForm } from "@/components/books/add-book-form";
import { PageHeader } from "@/components/common/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Add a book",
  description:
    "Share a title from your shelf with the BookNook community — cover, category, and copies.",
};

function AddBookSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
      <Skeleton className="h-44 w-full rounded-xl" />
      <div className="flex justify-end">
        <Skeleton className="h-10 w-40 rounded-full" />
      </div>
    </div>
  );
}

async function AddBookContent() {
  const session = await requireSession("/add-book");

  return (
    <AddBookForm
      viewer={{
        name: session.user.name,
        email: session.user.email,
      }}
    />
  );
}

export default function AddBookPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageHeader
        eyebrow="Contribute"
        title="Add a book"
        description="Share a title with the BookNook collection. It shows up on All Books the moment it is published."
      />

      <div className="mt-8 rounded-2xl border border-border/70 bg-card p-5 sm:p-7">
        <Suspense fallback={<AddBookSkeleton />}>
          <AddBookContent />
        </Suspense>
      </div>
    </div>
  );
}
