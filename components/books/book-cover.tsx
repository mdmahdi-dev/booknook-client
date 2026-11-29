"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "cn";

type BookCoverProps = {
  src?: string | null;
  title: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
};

function initials(title: string) {
  const words = title.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return words.map((word) => word[0]?.toUpperCase() ?? "").join("") || "B";
}

function CoverFallback({ title }: { title: string }) {
  return (
    <div
      aria-label={`Cover unavailable for ${title}`}
      role="img"
      className="relative flex size-full flex-col justify-between overflow-hidden bg-primary p-4 text-primary-foreground"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-1.5 w-px bg-primary-foreground/25"
      />
      <BookOpen className="size-4 opacity-60" aria-hidden="true" />
      <div>
        <p className="font-display text-2xl leading-tight font-semibold">
          {initials(title)}
        </p>
        <p className="mt-1 line-clamp-2 text-[0.65rem] tracking-wide text-primary-foreground/70 uppercase">
          {title}
        </p>
      </div>
    </div>
  );
}

/**
 * Holds the load-failure state for one cover URL. The parent keys this
 * component by `src`, so a new URL remounts it and resets the state — no
 * effect needed to react to prop changes.
 */
function CoverImage({
  src,
  title,
  className,
  priority,
}: {
  src: string;
  title: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <CoverFallback title={title} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Cover of ${title}`}
      className={cn("size-full object-cover", className)}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Book covers are user-supplied URLs, so this uses a plain <img> with a
 * graceful typographic fallback instead of remote image optimization.
 */
export function BookCover({
  src,
  title,
  className,
  imageClassName,
  priority = false,
}: BookCoverProps) {
  const coverUrl = src?.trim() ?? "";

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg bg-sage-100",
        className
      )}
    >
      {coverUrl ? (
        <CoverImage
          key={coverUrl}
          src={coverUrl}
          title={title}
          className={imageClassName}
          priority={priority}
        />
      ) : (
        <CoverFallback title={title} />
      )}
    </div>
  );
}
