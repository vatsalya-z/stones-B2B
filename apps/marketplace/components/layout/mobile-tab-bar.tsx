"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, LayoutGrid, Plus, Search, UserRound } from "lucide-react";
import { cn } from "@stone/ui";
import { useRfqModal } from "@/features/rfq/rfq-modal-context";

/** App-style bottom navigation for phones and tablets. */
export function MobileTabBar({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathname = usePathname() ?? "/";
  const { openRfqModal } = useRfqModal();
  // Product pages have their own price bar on phones.
  const onProduct = /^\/products\/[^/]+/.test(pathname);

  const tabs = [
    { href: "/", label: "Home", icon: House, active: pathname === "/" },
    { href: "/categories", label: "Categories", icon: LayoutGrid, active: pathname.startsWith("/categories") },
    null,
    { href: "/products", label: "Search", icon: Search, active: pathname === "/products" || pathname.startsWith("/suppliers") },
    {
      href: isLoggedIn ? "/buyer" : "/login",
      label: isLoggedIn ? "Account" : "Sign in",
      icon: UserRound,
      active: pathname.startsWith("/buyer") || pathname === "/login",
    },
  ] as const;

  return (
    <nav
      aria-label="Quick navigation"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden print:hidden",
        onProduct && "max-sm:hidden",
      )}
    >
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center">
        {tabs.map((tab) =>
          tab === null ? (
            <li key="post" className="flex justify-center">
              <button
                type="button"
                onClick={() => openRfqModal()}
                className="-mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lift ring-4 ring-white transition-transform active:scale-95"
                aria-label="Post a requirement"
              >
                <Plus className="h-6 w-6" aria-hidden="true" />
              </button>
            </li>
          ) : (
            <li key={tab.label}>
              <Link
                href={tab.href}
                aria-current={tab.active ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center gap-1 py-1 text-[11px] font-semibold transition-colors",
                  tab.active ? "text-brand-700" : "text-stone-500 hover:text-stone-800",
                )}
              >
                {tab.active ? <span className="absolute -top-2 h-1 w-6 rounded-full bg-brand-600" aria-hidden="true" /> : null}
                <tab.icon className="h-[22px] w-[22px]" strokeWidth={tab.active ? 2.3 : 1.8} aria-hidden="true" />
                {tab.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
