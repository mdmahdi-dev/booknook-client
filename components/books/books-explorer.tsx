"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookPlus, Search, SlidersHorizontal, X } from "lucide-react";

import { BookCard } from "@/components/books/book-card";
import { BookGridSkeleton } from "@/components/books/book-grid-skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApiQuery } from "@/hooks/use-api-query";
import { getBooks } from "@/lib/api";
import { BOOK_CATEGORIES } from "@/lib/categories";

const ALL_CATEGORIES = "all";

function newestFirst(
  a: { createdAt: string },
  b: { createdAt: string }
): number {
  return (
    (new Date(b.createdAt).getTime() || 0) -
    (new Date(a.createdAt).getTime() || 0)
  );
}

export function BooksExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialCategory = searchParams.get("category") ?? ALL_CATEGORIES;
  const initialSearch = searchParams.get("search") ?? "";

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);

  const { data, error, isLoading, reload } = useApiQuery(getBooks);

  const books = useMemo(() => {
    return data ? [...data].sort(newestFirst) : [];
  }, [data]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();

    for (const book of books) {
      const name = book.category?.trim() || "Uncategorized";
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    const ordered = BOOK_CATEGORIES.filter((name) => counts.has(name));
    const extras = [...counts.keys()]
      .filter((name) => !ordered.includes(name as (typeof BOOK_CATEGORIES)[number]))
      .sort((a, b) => a.localeCompare(b));

    return [...ordered, ...extras].map((name) => ({
      value: name,
      label: `${name} (${counts.get(name) ?? 0})`,
    }));
  }, [books]);

  const selectItems = [
    { value: ALL_CATEGORIES, label: "All categories" },
    ...categories,
  ];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return books.filter((book) => {
      const matchesQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);
      const bookCategory = book.category?.trim() || "Uncategorized";
      const matchesCategory =
        category === ALL_CATEGORIES || bookCategory === category;

      return matchesQuery && matchesCategory;
    });
  }, [books, category, search]);

  const hasFilters =
    search.trim().length > 0 || category !== ALL_CATEGORIES;

  function clearFilters() {
    setSearch("");
    setCategory(ALL_CATEGORIES);
    router.replace("/books", { scroll: false });
  }

  return (
    <div>
      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/70 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title or author..."
            aria-label="Search books by title or author"
            className="h-10 pr-9 pl-9 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <Select
            items={selectItems}
            value={category}
            onValueChange={(value) => {
              setCategory((value as string | null) ?? ALL_CATEGORIES);
            }}
          >
            <SelectTrigger className="h-10 w-full sm:w-52" aria-label="Filter by category">
              <SlidersHorizontal
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
              {categories.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              className="h-10 shrink-0"
              onClick={clearFilters}
            >
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
        <p aria-live="polite">
          {isLoading
            ? "Loading the shelves..."
            : `Showing ${filtered.length} of ${books.length} ${
                books.length === 1 ? "book" : "books"
              }`}
        </p>
        {hasFilters && !isLoading ? (
          <span className="hidden items-center gap-1.5 sm:flex">
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            Filters applied
          </span>
        ) : null}
      </div>

      <div className="mt-6">
        {isLoading ? (
          <BookGridSkeleton count={9} />
        ) : error ? (
          <ErrorState
            title="The shelves could not be loaded"
            message={error}
            onRetry={reload}
          />
        ) : books.length === 0 ? (
          <EmptyState
            icon={BookPlus}
            title="The shelves are empty"
            description="No books have been added yet. Share the first title with the community and start the collection."
            action={
              <Link href="/add-book" className={buttonVariants({ className: "rounded-full" })}>
                Add a book
              </Link>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No books match those filters"
            description="Try a different title, author, or category — or clear the filters to see the whole collection."
            action={
              <Button variant="outline" className="rounded-full" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
