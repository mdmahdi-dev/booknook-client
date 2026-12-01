import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Atom,
  BookPlus,
  CalendarClock,
  Compass,
  Feather,
  Landmark,
  LibraryBig,
  Puzzle,
  Quote,
  Sparkles,
} from "lucide-react";

import { HeroCarousel } from "@/components/home/hero-carousel";
import { LatestBooks } from "@/components/home/latest-books";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

export const metadata: Metadata = {
  title: "A shared shelf for every reader",
  description:
    "Borrow from a community-curated library, share books from your own shelf, and keep track of everything you are reading.",
};

const BENEFITS = [
  {
    icon: LibraryBig,
    title: "Borrow in a click",
    description:
      "Browse the collection and borrow any available copy. Stock counts update the moment you confirm.",
  },
  {
    icon: BookPlus,
    title: "Share your shelf",
    description:
      "Add books you own, set how many copies you can lend, and manage them all from My Books.",
  },
  {
    icon: CalendarClock,
    title: "Never lose a return",
    description:
      "Every borrow is tracked with clear dates and a simple return flow, so nothing slips away.",
  },
  {
    icon: Compass,
    title: "A considered collection",
    description:
      "Thoughtful categories — fiction, science, history, kids, and more — make it easy to wander.",
  },
] as const;

const CATEGORIES = [
  {
    label: "Fiction",
    icon: Feather,
    description: "Novels, short stories, and imagined worlds.",
  },
  {
    label: "Science",
    icon: Atom,
    description: "Curious minds, big questions, real discovery.",
  },
  {
    label: "History",
    icon: Landmark,
    description: "The people and places that shaped us.",
  },
  {
    label: "Kids",
    icon: Puzzle,
    description: "Picture books and first adventures.",
  },
  {
    label: "Others",
    icon: Sparkles,
    description: "Essays, poetry, reference, and everything else.",
  },
] as const;

/**
 * Swiper reads the clock during render (its autoplay timing), an unstable
 * value while prerendering, so the hero streams in behind a boundary instead
 * of being evaluated when the static shell is generated.
 */
function HeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-[2rem] bg-muted"
    >
      <div className="flex min-h-[540px] flex-col justify-end gap-4 p-8 sm:min-h-[580px] sm:p-10 lg:min-h-[620px] lg:p-14">
        <Skeleton className="h-4 w-40 rounded-full" />
        <Skeleton className="h-12 w-2/3 max-w-xl rounded-lg" />
        <Skeleton className="h-4 w-full max-w-lg rounded" />
        <Skeleton className="h-4 w-3/4 max-w-md rounded" />
        <div className="mt-4 flex gap-3">
          <Skeleton className="h-11 w-40 rounded-full" />
          <Skeleton className="h-11 w-36 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-7xl px-4 pt-6 pb-4 sm:px-6 sm:pt-8 lg:px-8">
        <Suspense fallback={<HeroFallback />}>
          <HeroCarousel />
        </Suspense>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <LatestBooks />
      </section>

      <section
        id="why-booknook"
        aria-labelledby="why-booknook-heading"
        className="relative scroll-mt-28 overflow-hidden border-y border-border/60 bg-sage-50/70 py-16 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-honey-200/40 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-sage-600 uppercase">
              Why BookNook
            </p>
            <h2
              id="why-booknook-heading"
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              A library that feels like a favourite chair.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              No queues, no late fees, and no complicated rules. Just a warm,
              well-kept shelf and a simple way to share it.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit, index) => (
              <div
                key={benefit.title}
                className="group flex flex-col rounded-2xl bg-card p-5 ring-1 ring-border/70 transition-shadow hover:shadow-[0_18px_40px_-28px_oklch(0.35_0.05_155/50%)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-sage-100 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <benefit.icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-sm text-muted-foreground/60">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="recommendations-heading"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-semibold tracking-[0.22em] text-sage-600 uppercase">
              Find your next read
            </p>
            <h2
              id="recommendations-heading"
              className="font-display mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              Wander by category.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Sometimes the best way to choose a book is to follow your mood.
              Start with a shelf and see where it takes you.
            </p>

            <figure className="mt-8 rounded-2xl border border-sage-200/80 bg-sage-50 p-6">
              <Quote
                className="size-5 text-sage-500"
                aria-hidden="true"
              />
              <blockquote className="font-display mt-3 text-lg leading-relaxed text-foreground">
                A reader lives a thousand lives before he dies. The man who
                never reads lives only one.
              </blockquote>
              <figcaption className="mt-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                George R. R. Martin
              </figcaption>
            </figure>

            <Link
              href="/books"
              className={buttonVariants({
                variant: "outline",
                className: "mt-6 rounded-full",
              })}
            >
              Browse every book
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map((category, index) => (
              <Link
                key={category.label}
                href={`/books?category=${encodeURIComponent(category.label)}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl bg-card p-5 ring-1 ring-border/70 transition-all hover:-translate-y-0.5 hover:ring-sage-300"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-sage-100 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <category.icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-2xl leading-none text-sage-200">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-foreground">
                  {category.label}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
                  Explore
                  <ArrowRight
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground sm:px-10 sm:py-14 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full border border-primary-foreground/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 bottom-0 size-72 rounded-full bg-honey-400/10 blur-2xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-[0.22em] text-honey-300 uppercase">
                The next chapter
              </p>
              <h2 className="font-display mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                Your next favourite book is already on the shelf.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
                Join BookNook to borrow, share, and keep track of the stories
                that matter to you. It is free, and it always will be.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/books"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  // Same clsx-only merge as the hero CTA: without twMerge the default
                  // variant's cream `text-primary-foreground` beat `text-primary` by CSS
                  // source order and the label vanished into the cream background.
                  "h-11 px-6 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                )}
              >
                Browse the shelves
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-11 rounded-full border-primary-foreground/30 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
                })}
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
