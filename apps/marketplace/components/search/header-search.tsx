"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { cn } from "@stone/ui";

/** Main Indian stone trading hubs, used as the location filter. */
export const STONE_HUBS = [
  "Makrana",
  "Kishangarh",
  "Udaipur",
  "Rajsamand",
  "Jaipur",
  "Jodhpur",
  "Jalore",
  "Bijolia",
  "Kota",
  "Dholpur",
  "Khammam",
  "Bengaluru",
  "Hosur",
  "Chennai",
  "Silvassa",
  "Ahmedabad",
  "Delhi NCR",
  "Mumbai",
] as const;

interface HeaderSearchProps {
  className?: string;
  /** Larger size for the homepage hero. */
  size?: "md" | "lg";
  autoFocus?: boolean;
}

export function HeaderSearch({ className, size = "md", autoFocus }: HeaderSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (location) params.set("location", location);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  const lg = size === "lg";

  return (
    <form
      role="search"
      onSubmit={onSubmit}
      className={cn(
        "flex w-full items-stretch overflow-hidden border border-stone-300 bg-white transition-shadow focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/10",
        lg ? "h-16 rounded-2xl p-1.5 shadow-soft" : "h-11 rounded-xl",
        className,
      )}
    >
      <label className="relative hidden shrink-0 items-center border-r border-stone-200 sm:flex">
        <span className="sr-only">Location</span>
        <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-stone-500" aria-hidden="true" />
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={cn(
            "h-full appearance-none bg-transparent pl-9 pr-7 text-sm font-medium text-stone-800 focus:outline-none",
            lg ? "w-44" : "w-36",
          )}
        >
          <option value="">All India</option>
          {STONE_HUBS.map((hub) => (
            <option key={hub} value={hub}>
              {hub}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-stone-500"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
        </svg>
      </label>
      <label className="flex min-w-0 flex-1 items-center">
        <span className="sr-only">Search stone, product or supplier</span>
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search marble, granite, sandstone, suppliers…"
          className={cn(
            "h-full w-full min-w-0 bg-transparent px-4 text-stone-900 placeholder:text-stone-500 focus:outline-none",
            lg ? "text-base" : "text-sm",
          )}
        />
      </label>
      <button
        type="submit"
        className={cn(
          "inline-flex shrink-0 items-center gap-2 bg-brand-600 font-semibold text-white transition-colors hover:bg-brand-700",
          lg ? "rounded-xl px-7 text-base" : "px-4 text-sm",
        )}
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span className={lg ? "" : "hidden xl:inline"}>Search</span>
      </button>
    </form>
  );
}
