import type { Metadata } from "next";
import { Suspense } from "react";

import {
  BookDetail,
  BookDetailSkeleton,
} from "@/components/books/book-detail";
import { requireSession } from "@/lib/session";

/**
 * This route has a dynamic param with no `generateStaticParams`, so the
 * header's `usePathname()` can't resolve during prerendering. `instant = false`
 * lets the route render at request time (it requires a session anyway) instead
 * of producing a static shell.
 */
export const instant = false;

export const metadata: Metadata = {
  title: "Book details",
  description:
    "View a book's details, availability, and the reader who shared it — then borrow a copy from BookNook.",
};

async function BookDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession(`/books/${id}`);

  return (
    <BookDetail
      bookId={id}
      viewer={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      }}
    />
  );
}

export default function BookDetailPage({ params }: PageProps<"/books/[id]">) {
  return (
    <Suspense fallback={<BookDetailSkeleton />}>
      <BookDetailContent params={params} />
    </Suspense>
  );
}
