import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  BookMarked,
  BookPlus,
  CheckCircle2,
  LibraryBig,
  Mail,
} from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { PageHeader } from "@/components/common/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatLongDate } from "@/lib/format";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "My profile",
  description:
    "Your BookNook account details — name, email, and shortcuts to your shelf and borrows.",
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "B";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

const QUICK_LINKS = [
  { href: "/add-book", label: "Add a book", icon: BookPlus },
  { href: "/my-books", label: "My books", icon: BookMarked },
  { href: "/my-borrows", label: "My borrows", icon: LibraryBig },
] as const;

function ProfileSkeleton() {
  return (
    <div aria-hidden="true" className="mt-8 space-y-6">
      <Skeleton className="h-56 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}

async function ProfileContent() {
  const session = await requireSession("/profile");
  const { user } = session;

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="font-display text-xl">Account</CardTitle>
          <CardDescription>
            These details come from your signed-in account and are used on
            every book you add or borrow.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-4">
            <Avatar size="lg" className="size-16">
              {user.image ? <AvatarImage src={user.image} alt="" /> : null}
              <AvatarFallback className="text-lg">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="font-display truncate text-xl font-semibold text-foreground">
                {user.name}
              </p>
              <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                {user.email}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {user.emailVerified ? (
                  <Badge
                    variant="outline"
                    className="border-sage-200 bg-sage-50 text-sage-700"
                  >
                    <CheckCircle2 aria-hidden="true" />
                    Email verified
                  </Badge>
                ) : null}
                <Badge variant="secondary">Member since {formatLongDate(user.createdAt)}</Badge>
              </div>
            </div>
          </div>

          <Separator className="my-5" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              BookNook keeps your name and email with each book you share and
              each copy you borrow, so the shelves stay accurate for everyone.
            </p>
            <LogoutButton />
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="font-display text-xl">Your shortcuts</CardTitle>
          <CardDescription>
            Jump straight to the parts of the library you use most.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2.5">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-sage-300 hover:bg-sage-50"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-sage-100 text-primary">
                <link.icon className="size-4" aria-hidden="true" />
              </span>
              {link.label}
            </Link>
          ))}
          <Link
            href="/books"
            className={buttonVariants({ variant: "outline", className: "mt-1 rounded-full" })}
          >
            <LibraryBig aria-hidden="true" />
            Browse all books
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageHeader
        eyebrow="Your account"
        title="My profile"
        description="A quick look at who you are signed in as, and where to go next."
      />

      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
