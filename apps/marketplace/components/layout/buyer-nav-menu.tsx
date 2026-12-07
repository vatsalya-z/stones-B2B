"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  User,
  ChevronDown,
  LayoutDashboard,
  ClipboardList,
  FileText,
  Heart,
  MessageSquare,
  Settings,
  LogOut,
  Store,
  LifeBuoy,
} from "lucide-react";
import { BuyerSignInModal } from "@/components/auth/buyer-signin-modal";

interface BuyerNavMenuProps {
  isLoggedIn: boolean;
  userEmail: string | null;
  userName?: string | null;
}

export function BuyerNavMenu({
  isLoggedIn: initialIsLoggedIn,
  userEmail: initialUserEmail,
  userName: initialUserName,
}: BuyerNavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(initialIsLoggedIn);
  const [userEmail, setUserEmail] = useState(initialUserEmail);
  const [userName, setUserName] = useState(initialUserName);
  const menuRef = useRef<HTMLDivElement>(null);

  // Sync client-side auth state
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            setIsLoggedIn(true);
            setUserEmail(data.user.email);
            setUserName(data.user.name || null);
          } else {
            setIsLoggedIn(false);
            setUserEmail(null);
            setUserName(null);
          }
        }
      } catch {
        // use initial
      }
    }
    checkAuth();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleSignOut() {
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } catch {
      // fallback
    }
    window.location.reload();
  }

  function handleOpenSignIn() {
    setIsOpen(false);
    setIsAuthModalOpen(true);
  }

  const displayName = userName || (userEmail ? userEmail.split("@")[0] : null);
  const navTriggerLabel = isLoggedIn
    ? (userName && userName.length <= 10 && !userName.toLowerCase().includes("account")
        ? userName
        : "My Account")
    : "Sign In";

  const accountLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/buyer/rfqs", label: "My requirements", icon: ClipboardList },
    { href: "/buyer/quotes", label: "Quotes received", icon: FileText },
    { href: "/buyer/messages", label: "Messages", icon: MessageSquare },
    { href: "/buyer/favourites", label: "Saved items", icon: Heart },
    { href: "/buyer/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-100 text-stone-700 ring-1 ring-stone-300">
          {isLoggedIn && displayName ? (
            <span className="text-xs font-bold uppercase">{displayName.charAt(0)}</span>
          ) : (
            <User className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <span className="whitespace-nowrap">{navTriggerLabel}</span>
        <ChevronDown
          className={`h-4 w-4 text-stone-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-lg border border-stone-200 bg-white py-2 shadow-card-hover">
          {isLoggedIn ? (
            <>
              <div className="border-b border-stone-200 px-4 pb-3 pt-1">
                <p className="truncate text-sm font-semibold text-stone-900">{displayName}</p>
                {userEmail ? <p className="truncate text-xs text-stone-500">{userEmail}</p> : null}
              </div>
              <nav className="py-1">
                {accountLinks.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-stone-800 hover:bg-stone-50"
                  >
                    <Icon className="h-4 w-4 text-stone-500" aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="border-t border-stone-200 pt-1">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-stone-700 hover:bg-stone-50 hover:text-red-700"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="px-4 pb-3 pt-1">
                <p className="text-sm text-stone-600">Sign in to track your requirements and quotes.</p>
                <button
                  type="button"
                  onClick={handleOpenSignIn}
                  className="mt-3 w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Sign in
                </button>
                <p className="mt-2 text-center text-sm text-stone-600">
                  New here?{" "}
                  <Link href="/register" onClick={() => setIsOpen(false)} className="font-semibold text-brand-700 hover:underline">
                    Create an account
                  </Link>
                </p>
              </div>
              <nav className="border-t border-stone-200 py-1">
                <Link
                  href="/request-quote"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-stone-800 hover:bg-stone-50"
                >
                  <ClipboardList className="h-4 w-4 text-stone-500" aria-hidden="true" />
                  Post a requirement
                </Link>
                <Link
                  href="/suppliers"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-stone-800 hover:bg-stone-50"
                >
                  <Store className="h-4 w-4 text-stone-500" aria-hidden="true" />
                  Browse suppliers
                </Link>
              </nav>
            </>
          )}
          <div className="border-t border-stone-200 pt-1">
            <Link
              href="/contact"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
            >
              <LifeBuoy className="h-4 w-4 text-stone-500" aria-hidden="true" />
              Help &amp; contact
            </Link>
          </div>
        </div>
      )}

      <BuyerSignInModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          setIsAuthModalOpen(false);
          window.location.reload();
        }}
      />
    </div>
  );
}
