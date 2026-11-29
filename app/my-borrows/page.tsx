import type { Metadata } from "next";
import { Suspense } from "react";

import { MyBorrowsManager } from "@/components/borrows/my-borrows-manager";
import { PageHeader } from "@/components/common/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "My borrows",
  description:
    "Every book you have borrowed from BookNook, with borrow dates, return dates, and one-click returns.",
};

function MyBorrowsSkeleton() {
  return (
    <div aria-hidden="true" className="mt-8 space-y-3">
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

async function MyBorrowsContent() {
  await requireSession("/my-borrows");

  return <MyBorrowsManager />;
}

export default function MyBorrowsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageHeader
        eyebrow="Your reading"
        title="My borrows"
        description="Everything you have taken from the shelf, with the dates that keep the library honest."
      />

      <div className="mt-8">
        <Suspense fallback={<MyBorrowsSkeleton />}>
          <MyBorrowsContent />
        </Suspense>
      </div>
    </div>
  );
}
