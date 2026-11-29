import type { ReactNode } from "react";

/**
 * The auth pages sit inside the global header/footer, so this is a compact
 * centered panel rather than a full-screen takeover: no extra brand mark
 * (the site header already owns it) and no `min-h-svh` (which pushed the
 * page past the viewport under the header).
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-hidden bg-muted/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-[26rem] -translate-x-1/2 rounded-full bg-foreground/5 blur-3xl"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-4 py-12 sm:py-16">
        {children}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          A quiet corner for every reader.
        </p>
      </div>
    </div>
  );
}
