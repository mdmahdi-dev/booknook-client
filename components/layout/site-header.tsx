"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookMarked,
  ChevronDown,
  LayoutDashboard,
  LibraryBig,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { authClient, logout } from "@/lib/auth-client";
import { BrandMark } from "@/components/common/brand-mark";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/books", label: "All Books" },
] as const;

const MEMBER_NAV = [
  { href: "/add-book", label: "Add Book" },
  { href: "/my-books", label: "My Books" },
  { href: "/my-borrows", label: "My Borrows" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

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

function navLinkClass(active: boolean) {
  return cn(
    "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
    active
      ? "bg-sage-100 text-primary"
      : "text-muted-foreground hover:bg-sage-50 hover:text-foreground"
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user;
  const memberLinks = user ? MEMBER_NAV : [];

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await logout();
      setMobileOpen(false);
      toast.success("You have been signed out.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not sign out."
      );
      setIsSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-lg">
      <div className="hidden border-b border-border/50 bg-sage-50/80 sm:block">
        <div className="mx-auto flex h-8 w-full max-w-7xl items-center justify-between px-4 text-[0.7rem] tracking-wide text-sage-700 sm:px-6 lg:px-8">
          <p>A shared shelf, open to every reader.</p>
          <Link
            href="/books"
            className="font-medium underline-offset-4 hover:underline"
          >
            Browse the collection
          </Link>
        </div>
      </div>

      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <BrandMark />

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {[...PUBLIC_NAV, ...memberLinks].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={navLinkClass(isActive(pathname, item.href))}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {isPending ? (
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
          ) : user ? (
            <UserMenu
              name={user.name}
              email={user.email}
              image={user.image ?? null}
              onSignOut={handleSignOut}
              isSigningOut={isSigningOut}
            />
          ) : (
            <>
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ size: "sm", className: "px-3.5" })}
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          {user ? (
            <UserMenu
              name={user.name}
              email={user.email}
              image={user.image ?? null}
              onSignOut={handleSignOut}
              isSigningOut={isSigningOut}
              compact
            />
          ) : null}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[19rem] sheet-content">
              <SheetHeader>
                <SheetTitle className="font-display text-xl">Menu</SheetTitle>
                <SheetDescription>
                  Find your next read or manage your shelf.
                </SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-3"
              >
                {PUBLIC_NAV.map((item) => (
                  <MobileLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    icon={
                      item.href === "/" ? LayoutDashboard : LibraryBig
                    }
                    active={isActive(pathname, item.href)}
                    onNavigate={() => setMobileOpen(false)}
                  />
                ))}

                {user ? (
                  <>
                    <Separator className="my-2" />
                    {MEMBER_NAV.map((item) => (
                      <MobileLink
                        key={item.href}
                        href={item.href}
                        label={item.label}
                        icon={
                          item.href === "/add-book" ? PlusCircle : BookMarked
                        }
                        active={isActive(pathname, item.href)}
                        onNavigate={() => setMobileOpen(false)}
                      />
                    ))}
                    <MobileLink
                      href="/profile"
                      label="My Profile"
                      icon={UserRound}
                      active={isActive(pathname, "/profile")}
                      onNavigate={() => setMobileOpen(false)}
                    />
                  </>
                ) : null}
              </nav>

              <SheetFooter>
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 rounded-xl border bg-muted/40 p-3">
                      <Avatar>
                        {user.image ? (
                          <AvatarImage src={user.image} alt="" />
                        ) : null}
                        <AvatarFallback>{initials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                    >
                      {isSigningOut ? (
                        <Loader2 className="animate-spin" aria-hidden="true" />
                      ) : (
                        <LogOut aria-hidden="true" />
                      )}
                      {isSigningOut ? "Signing out..." : "Sign out"}
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      <LogIn aria-hidden="true" />
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants()}
                    >
                      Create account
                    </Link>
                  </div>
                )}
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function MobileLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: typeof LibraryBig;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-sage-100 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </Link>
  );
}

function UserMenu({
  name,
  email,
  image,
  onSignOut,
  isSigningOut,
  compact = false,
}: {
  name: string;
  email: string;
  image: string | null;
  onSignOut: () => void;
  isSigningOut: boolean;
  compact?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size={compact ? "icon" : "default"}
            className={cn(
              "rounded-full",
              compact ? "" : "h-9 gap-2 pr-2 pl-1"
            )}
            aria-label="Open account menu"
          />
        }
      >
        <Avatar size="sm">
          {image ? <AvatarImage src={image} alt="" /> : null}
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
        {compact ? (
          <span className="sr-only">Account menu</span>
        ) : (
          <>
            <span className="hidden max-w-24 truncate text-sm font-medium sm:inline">
              {name.split(" ")[0]}
            </span>
            <ChevronDown
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="px-2 py-2">
          <span className="flex items-center gap-2.5">
            <Avatar>
              {image ? <AvatarImage src={image} alt="" /> : null}
              <AvatarFallback>{initials(name)}</AvatarFallback>
            </Avatar>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-foreground">
                {name}
              </span>
              <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                {email}
              </span>
            </span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/profile" />}>
          <UserRound aria-hidden="true" />
          My profile
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/my-books" />}>
          <BookMarked aria-hidden="true" />
          My books
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/my-borrows" />}>
          <LibraryBig aria-hidden="true" />
          My borrows
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={onSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <LogOut aria-hidden="true" />
          )}
          {isSigningOut ? "Signing out..." : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
