"use client";

import { StonePlaceholder } from "@/components/ui/stone-placeholder";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { LayoutGrid, ChevronDown, ArrowRight } from "lucide-react";
import { cn } from "@stone/ui";

const CATEGORY_ITEMS = [
  {
    name: "Sandstone",
    slug: "sandstone",
    varieties: "Agra Red, Dholpur Beige, Mint, Kandla Grey, Jodhpur Pink",
    image: "/images/categories/sandstone-macro.jpg",
  },
  {
    name: "Marble",
    slug: "marble",
    varieties: "Indian White, Indian Colored, Imported Marble",
    image: "/images/categories/marble-macro.jpg",
  },
  {
    name: "Granite",
    slug: "granite",
    varieties: "North India, South India, Imported Granite",
    image: "/images/categories/granite-macro.jpg",
  },
  {
    name: "Onyx",
    slug: "onyx",
    varieties: "Indian Onyx, Imported Onyx",
    image: null,
  },
  {
    name: "Semi Precious Stone",
    slug: "semi-precious-stone",
    varieties: "Agate, Carnelian, Jasper, Lapis Lazuli, Amethyst",
    image: null,
  },
  {
    name: "Travertine",
    slug: "travertine",
    varieties: "Classic Cream, Walnut, Silver Travertine",
    image: "/images/categories/travertine.webp",
  },
  {
    name: "Slate Stone",
    slug: "slate",
    varieties: "Kund Black, Peacock, Rustic Multi-color",
    image: "/images/categories/slate-macro.jpg",
  },
  {
    name: "Limestone",
    slug: "limestone",
    varieties: "Kota Blue, Kota Brown, Jaisalmer, Tandur",
    image: "/images/categories/limestone-macro.jpg",
  },
  {
    name: "Pebbles",
    slug: "pebbles",
    varieties: "River Pebbles, White Pebbles, Mixed Pebbles",
    image: "/images/categories/decorative-stone.webp",
  },
];

export function CategoriesMegaMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 200);
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex h-11 items-center gap-2 border-b-2 px-1 text-sm font-semibold transition-colors",
          isOpen
            ? "border-brand-600 text-brand-700"
            : "border-transparent text-stone-800 hover:text-brand-700",
        )}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
        <span>All categories</span>
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-50 w-[640px] rounded-b-lg border border-stone-200 bg-white p-5 shadow-card-hover">
          <div className="grid grid-cols-3 gap-x-4 gap-y-1">
            {CATEGORY_ITEMS.map((item) => (
              <Link
                key={item.slug}
                href={`/products?category=${item.slug}`}
                onClick={() => setIsOpen(false)}
                className="group flex items-center gap-3 rounded-md p-2 hover:bg-stone-50"
              >
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-stone-200">
                  {item.image ? (
                    <Image src={item.image} alt="" fill sizes="40px" className="object-cover" />
                  ) : (
                    <StonePlaceholder markSize={22} />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-stone-900 group-hover:text-brand-700">
                    {item.name}
                  </span>
                  <span className="block truncate text-xs text-stone-500">{item.varieties}</span>
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-4 text-sm">
            <Link
              href="/categories"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
            >
              See all categories <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/request-quote"
              onClick={() => setIsOpen(false)}
              className="text-stone-600 hover:text-stone-900"
            >
              Can&apos;t find it? Post your requirement
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
