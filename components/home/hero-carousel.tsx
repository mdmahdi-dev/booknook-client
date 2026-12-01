"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { A11y, Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const SLIDES = [
  {
    kicker: "Welcome to BookNook",
    title: "A quiet corner for every reader.",
    description:
      "Browse a shared collection of stories, ideas, and beautiful books — then take one home. Borrowing is free, and the shelves are always growing.",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "Tall wooden shelves filled with books in a warm library",
    primary: { href: "/books", label: "Browse books" },
    secondary: { href: "/register", label: "Join the library" },
  },
  {
    kicker: "Curated shelves",
    title: "Stories worth slowing down for.",
    description:
      "From debut novels to enduring histories, every title here was added by a reader who loved it. Find something that stays with you.",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "An open book resting on a table in soft window light",
    primary: { href: "/books", label: "Explore the collection" },
    secondary: { href: "#new-arrivals", label: "See new arrivals" },
  },
  {
    kicker: "Share your shelf",
    title: "Pass on the books you love.",
    description:
      "Add a title to BookNook, keep track of your copies, and let another reader discover it. A good book deserves more than one reader.",
    image:
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1800&q=80",
    imageAlt: "A stack of well-read books on a wooden surface",
    primary: { href: "/add-book", label: "Add a book" },
    secondary: { href: "#why-booknook", label: "How it works" },
  },
] as const;

const FEATURES = ["Borrow free", "Share your shelf", "Track returns"];

export function HeroCarousel() {
  return (
    <section aria-label="Featured BookNook collections">
      <Swiper
        modules={[Autoplay, Pagination, A11y]}
        autoplay={{
          delay: 6500,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        pagination={{ clickable: true }}
        loop
        speed={750}
        a11y={{ enabled: true }}
        className="booknook-hero overflow-hidden rounded-[2rem] shadow-[0_30px_80px_-40px_oklch(0.3_0.05_155/55%)]"
      >
        {SLIDES.map((slide) => (
          <SwiperSlide key={slide.title}>
            <div className="relative flex min-h-[540px] items-center overflow-hidden sm:min-h-[580px] lg:min-h-[620px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="absolute inset-0 size-full object-cover"
                loading="eager"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-r from-ink/95 via-ink/75 to-ink/20"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-transparent"
              />

              <div className="relative z-10 w-full px-6 py-16 pb-24 sm:px-10 lg:px-14 lg:py-20 lg:pb-28">
                <div className="max-w-2xl">
                  <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.24em] text-honey-300 uppercase">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    {slide.kicker}
                  </p>
                  <h1 className="font-display mt-4 text-4xl leading-[1.05] font-semibold tracking-tight text-cream sm:text-5xl lg:text-6xl">
                    {slide.title}
                  </h1>
                  <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream/80 sm:text-base">
                    {slide.description}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      href={slide.primary.href}
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        // buttonVariants() merges with clsx only (no tailwind-merge), so
                        // the default variant's `bg-primary text-primary-foreground
                        // hover:bg-primary/80` would sit on the element NEXT TO these
                        // overrides and win by CSS source order — cream text on the cream
                        // background, i.e. an invisible label. `cn` (twMerge) drops those
                        // variant classes so only one rule per property survives. Geometry
                        // is untouched: the base `rounded-lg` is left in place (it already
                        // beat `rounded-full` in the cascade), as are `h-11` / `px-6`.
                        "h-11 px-6 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                      )}
                    >
                      {slide.primary.label}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                    <Link
                      href={slide.secondary.href}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "h-11 rounded-full border-cream/30 bg-cream/5 px-6 text-sm text-cream backdrop-blur hover:bg-cream/15 hover:text-cream"
                      )}
                    >
                      {slide.secondary.label}
                    </Link>
                  </div>

                  <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-cream/65">
                    {FEATURES.map((feature) => (
                      <li key={feature} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="size-1 rounded-full bg-honey-400"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
