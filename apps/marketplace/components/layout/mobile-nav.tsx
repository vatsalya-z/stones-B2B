"use client";

import { BrandLogo } from "@stone/ui";
import { useState, useEffect, useRef, useId, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Layers,
  Building2,
  LayoutGrid,
  HelpCircle,
  FileText,
  FileCheck2,
  ShoppingBag,
  User,
  X,
  LogOut,
} from "lucide-react";
import { cn } from "@stone/ui";
import { getPortalUrl } from "@stone/utils";
import { useRfqModal } from "@/features/rfq/rfq-modal-context";

export interface MobileNavProps {
  isLoggedIn: boolean;
  userEmail?: string | null;
  userName?: string | null;
  isBuyer?: boolean;
  isSeller?: boolean;
  isAdmin?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideDefaultTrigger?: boolean;
}

interface NavItemConfig {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export function MobileNav({
  isLoggedIn,
  userEmail,
  userName,
  isBuyer = false,
  isSeller = false,
  isAdmin = false,
  isOpen: controlledOpen,
  onOpenChange,
  hideDefaultTrigger = false,
}: MobileNavProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof controlledOpen === "boolean";
  const open = isControlled ? controlledOpen : internalOpen;

  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const isControlledRef = useRef(isControlled);
  isControlledRef.current = isControlled;
  const openRef = useRef(open);
  openRef.current = open;

  const setOpen = useCallback((val: boolean | ((prev: boolean) => boolean)) => {
    const nextVal = typeof val === "function" ? val(openRef.current) : val;
    if (!isControlledRef.current) {
      setInternalOpen(nextVal);
    }
    onOpenChangeRef.current?.(nextVal);
  }, []);

  const pathname = usePathname();
  const { openRfqModal } = useRfqModal();
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Close drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  // Handle Escape key to close & restore focus
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  // Prevent background body scroll when open and manage focus (iOS-safe fixed body lock)
  useEffect(() => {
    if (!open) return;

    // Capture the current scroll position so we can pin body at that exact offset
    const scrollY = window.scrollY || document.documentElement.scrollTop;

    // Save original styles to restore cleanly on unmount / close
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyLeft = document.body.style.left;
    const prevBodyRight = document.body.style.right;
    const prevBodyWidth = document.body.style.width;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const prevHtmlScrollBehavior = document.documentElement.style.scrollBehavior;

    // 1. Lock html root to prevent viewport bouncing & scroll chaining
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
    document.documentElement.style.scrollBehavior = "auto";

    // 2. Lock body with position: fixed at the exact negative scroll offset
    // This is the industry-standard technique to prevent iOS Safari & mobile Chrome background scroll leaking
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    return () => {
      clearTimeout(timer);

      // Restore html root styles
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      document.documentElement.style.scrollBehavior = prevHtmlScrollBehavior;

      // Restore body styles
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.left = prevBodyLeft;
      document.body.style.right = prevBodyRight;
      document.body.style.width = prevBodyWidth;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;

      // Restore exact scroll position without jump or smooth delay
      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
    };
  }, [open]);

  // Determine navigation menu rows based on authentication and role
  const getNavItems = (): NavItemConfig[] => {
    const items: NavItemConfig[] = [
      { label: "Home", href: "/", icon: Home },
      { label: "Products", href: "/products", icon: Layers },
      { label: "Suppliers", href: "/suppliers", icon: Building2 },
      { label: "Categories", href: "/categories", icon: LayoutGrid },
      { label: "How it works", href: "/how-it-works", icon: HelpCircle },
    ];

    if (!isLoggedIn) {
      // Guest users see the public RFQ entry point
      items.push({
        label: "Get Best Price",
        href: "/request-quote",
        icon: FileText,
      });
      // Quotations and Orders are protected buyer/seller pages — not shown to guests
    } else if (isBuyer) {
      items.push(
        { label: "RFQ / Enquiries", href: "/buyer/rfqs", icon: FileText },
        { label: "Quotations", href: "/buyer/quotes", icon: FileCheck2 },
        { label: "Orders", href: "/buyer/orders", icon: ShoppingBag },
      );
    } else if (isSeller) {
      items.push(
        { label: "RFQ / Enquiries", href: "/seller/enquiries", icon: FileText },
        { label: "Quotations", href: "/seller/quotes", icon: FileCheck2 },
        { label: "Orders", href: "/seller/orders", icon: ShoppingBag },
      );
    } else if (isAdmin) {
      items.push(
        { label: "RFQ / Enquiries", href: "/admin/enquiries", icon: FileText },
        { label: "Quotations", href: "/admin/quotes", icon: FileCheck2 },
        { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
      );
    } else {
      // General authenticated member
      items.push({
        label: "Get Best Price",
        href: "/request-quote",
        icon: FileText,
      });
    }

    return items;
  };

  const navItems = getNavItems();

  const getPortalLink = () => {
    // /dashboard redirects admins and sellers to their own subdomain portals.
    if (isAdmin) return { href: "/dashboard", label: "Admin Console" };
    if (isSeller) return { href: "/dashboard", label: "Seller Portal" };
    if (isBuyer) return { href: "/buyer/dashboard", label: "Buyer Portal" };
    return { href: "/dashboard", label: "Dashboard" };
  };

  const portal = getPortalLink();
  const displayName = userName || (userEmail ? userEmail.split("@")[0] : null);

  async function handleSignOut() {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } catch {
      // ignore and reload anyway
    }
    window.location.href = "/";
  }

  return (
    <>
      {!hideDefaultTrigger ? (
        <button
          ref={hamburgerRef}
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100"
          aria-label="Open menu"
          aria-expanded={open}
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      ) : null}

      {mounted
        ? createPortal(
            <div
              className={cn(
                "fixed inset-0 z-[65]",
                open ? "pointer-events-auto" : "pointer-events-none",
              )}
              aria-hidden={!open}
            >
              <div
                className={cn(
                  "absolute inset-0 bg-brand-950/55 backdrop-blur-[2px] transition-opacity duration-300",
                  open ? "opacity-100" : "opacity-0",
                )}
                onClick={() => setOpen(false)}
              />
              <div
                ref={drawerRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className={cn(
                  "absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col overflow-hidden rounded-r-3xl bg-white shadow-2xl transition-transform duration-500 ease-out-soft",
                  open ? "translate-x-0" : "-translate-x-full",
                )}
              >
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-stone-100 px-5">
                  <Link
                    href="/"
                    onClick={() => setOpen(false)}
                    id={titleId}
                    aria-label="StonesDekho home"
                  >
                    <BrandLogo markSize={30} textClassName="text-lg" />
                  </Link>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition-all hover:rotate-90 hover:text-stone-900"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain">
                  <div className="m-4 rounded-2xl bg-gradient-to-br from-sand-50 to-brand-50/70 p-4">
                    {isLoggedIn ? (
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-bold uppercase text-brand-700 shadow-soft">
                            {displayName ? (
                              displayName.charAt(0)
                            ) : (
                              <User className="h-5 w-5" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-stone-900">
                              {displayName ?? "My account"}
                            </p>
                            <Link
                              href={portal.href}
                              onClick={() => setOpen(false)}
                              className="text-sm font-medium text-brand-700"
                            >
                              {portal.label}
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-stone-700">
                          Sign in to see your quotes and orders.
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <Link
                            href="/login"
                            onClick={() => setOpen(false)}
                            className="btn-secondary"
                          >
                            Sign in
                          </Link>
                          <Link
                            href="/register"
                            onClick={() => setOpen(false)}
                            className="btn-primary"
                          >
                            Register
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  <nav aria-label="Main" className="space-y-0.5 px-2">
                    {navItems.map((item) => {
                      const active =
                        item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
                      const Icon = item.icon;
                      if (item.href === "/request-quote") {
                        return (
                          <button
                            key={item.href}
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              openRfqModal();
                            }}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-medium text-stone-800 transition-colors hover:bg-stone-50"
                          >
                            <Icon className="h-5 w-5 text-stone-500" />
                            Post requirement
                          </button>
                        );
                      }
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition-colors hover:bg-stone-50",
                            active ? "bg-brand-50 text-brand-800" : "text-stone-800",
                          )}
                          aria-current={active ? "page" : undefined}
                        >
                          <Icon
                            className={cn("h-5 w-5", active ? "text-brand-700" : "text-stone-500")}
                          />
                          {item.label}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-3 border-t border-stone-100 px-5 py-5">
                    <p className="type-eyebrow">Browse stone</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {["marble", "granite", "sandstone", "limestone", "slate", "onyx"].map(
                        (slug) => (
                          <li key={slug}>
                            <Link
                              href={`/products?category=${slug}`}
                              onClick={() => setOpen(false)}
                              className="inline-flex rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-sm capitalize text-stone-700 transition-colors hover:border-brand-600 hover:text-brand-700"
                            >
                              {slug}
                            </Link>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                </div>

                <div className="shrink-0 border-t border-stone-100 px-5 py-4 text-sm">
                  <div className="flex items-center justify-between">
                    <Link href="/contact" onClick={() => setOpen(false)} className="text-stone-600">
                      Help &amp; contact
                    </Link>
                    {isLoggedIn ? (
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="inline-flex items-center gap-1.5 text-stone-600"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Sign out
                      </button>
                    ) : (
                      <a
                        href={getPortalUrl("seller", "/register")}
                        className="font-semibold text-brand-700"
                      >
                        Sell on StonesDekho
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

// Desktop search icon (client component)
export function SearchButton() {
  return (
    <Link
      href="/products"
      className="flex h-10 w-10 items-center justify-center rounded-xl text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
      aria-label="Search products"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
        />
      </svg>
    </Link>
  );
}
