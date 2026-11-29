import Link from "next/link";
import { BookOpen } from "lucide-react";
import { cn } from "cn";

type BrandMarkProps = {
  href?: string;
  variant?: "default" | "inverse";
  className?: string;
};

export function BrandMark({
  href = "/",
  variant = "default",
  className,
}: BrandMarkProps) {
  const inverse = variant === "inverse";

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      aria-label="BookNook home"
    >
      <span
        className={cn(
          "grid size-9 place-items-center rounded-xl shadow-sm transition-transform duration-200 group-hover:-rotate-3",
          inverse
            ? "bg-primary-foreground text-primary"
            : "bg-primary text-primary-foreground"
        )}
      >
        <BookOpen className="size-4.5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-xl font-semibold tracking-tight",
            inverse ? "text-primary-foreground" : "text-foreground"
          )}
        >
          BookNook
        </span>
        <span
          className={cn(
            "mt-0.5 text-[0.58rem] font-medium tracking-[0.24em] uppercase",
            inverse ? "text-primary-foreground/60" : "text-muted-foreground"
          )}
        >
          Online library
        </span>
      </span>
    </Link>
  );
}
