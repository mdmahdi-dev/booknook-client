import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

import { BrandMark } from "@/components/common/brand-mark";

const EXPLORE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All books" },
  { href: "/add-book", label: "Add a book" },
  { href: "/my-borrows", label: "My borrows" },
];

const SHELF_LINKS = [
  { href: "/my-books", label: "My books" },
  { href: "/profile", label: "My profile" },
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Create account" },
];

const SOCIAL_LINKS = [
  { href: "https://www.instagram.com", label: "Instagram" },
  { href: "https://www.facebook.com", label: "Facebook" },
  { href: "https://x.com", label: "X" },
  { href: "https://github.com", label: "GitHub" },
];

/**
 * `new Date()` is an unstable value during prerendering, so the footer year
 * is read inside a cached function (see the Cache Components guidance).
 */
async function getCopyrightYear(): Promise<number> {
  "use cache";
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getCopyrightYear();

  return (
    <footer className="mt-auto bg-primary text-primary-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div className="max-w-sm">
            <BrandMark variant="inverse" />
            <p className="mt-5 text-sm leading-relaxed text-primary-foreground/70">
              A warm, modern library for readers and sharers. Browse the
              shelves, borrow a story, or add a title you love to the
              collection.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-primary-foreground/20 px-3 py-1.5 text-xs font-medium text-primary-foreground/80 transition-colors hover:border-primary-foreground/50 hover:text-primary-foreground"
                >
                  {social.label}
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Explore" links={EXPLORE_LINKS} />

          <FooterColumn title="Your shelf" links={SHELF_LINKS} />

          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] text-primary-foreground/50 uppercase">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-primary-foreground/75">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden="true" />
                <a
                  href="mailto:hello@booknook.library"
                  className="underline-offset-4 hover:text-primary-foreground hover:underline"
                >
                  hello@booknook.library
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden="true" />
                <span>+1 (617) 555-0148</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 opacity-70" aria-hidden="true" />
                <span>
                  18 Linden Lane
                  <br />
                  Boston, MA 02108
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} BookNook. Made for readers, by
            readers.
          </p>
          <p className="flex items-center gap-4">
            <span>Open daily, 9am – 9pm</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>Borrowing is always free</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold tracking-[0.2em] text-primary-foreground/50 uppercase">
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-primary-foreground/75 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
