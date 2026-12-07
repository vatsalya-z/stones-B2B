"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@stone/ui";

/** Sticky header that turns frosted and gains a shadow once the page scrolls. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b transition-[background-color,box-shadow,border-color] duration-300 print:hidden",
        scrolled
          ? "border-stone-200/70 bg-white/85 shadow-[0_8px_24px_-16px_rgb(24_35_31/0.25)] backdrop-blur-xl"
          : "border-stone-200 bg-white",
      )}
    >
      {children}
    </header>
  );
}
