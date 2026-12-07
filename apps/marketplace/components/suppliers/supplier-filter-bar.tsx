"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { cn } from "@stone/ui";

export const SUPPLIER_TYPES = [
  { value: "", label: "All types" },
  { value: "quarry_owner", label: "Quarry owner" },
  { value: "processor", label: "Processor / factory" },
  { value: "exporter", label: "Exporter" },
  { value: "manufacturer", label: "Manufacturer" },
  { value: "wholesaler", label: "Wholesaler / stockist" },
];

export const SUPPLIER_STATES = [
  { value: "", label: "All states" },
  { value: "Rajasthan", label: "Rajasthan" },
  { value: "Gujarat", label: "Gujarat" },
  { value: "Andhra Pradesh", label: "Andhra Pradesh" },
  { value: "Telangana", label: "Telangana" },
  { value: "Karnataka", label: "Karnataka" },
  { value: "Tamil Nadu", label: "Tamil Nadu" },
  { value: "Madhya Pradesh", label: "Madhya Pradesh" },
  { value: "Haryana", label: "Haryana" },
  { value: "Maharashtra", label: "Maharashtra" },
];

function buildUrl(params: { q?: string; type?: string; state?: string }) {
  const next = new URLSearchParams();
  if (params.q?.trim()) next.set("q", params.q.trim());
  if (params.type) next.set("type", params.type);
  if (params.state) next.set("state", params.state);
  const qs = next.toString();
  return qs ? `/suppliers?${qs}` : "/suppliers";
}

const fieldClass =
  "h-11 rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10";

export function SupplierFilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeQ = searchParams.get("q") ?? "";
  const activeType = searchParams.get("type") ?? "";
  const activeState = searchParams.get("state") ?? "";

  const [q, setQ] = useState(activeQ);
  useEffect(() => setQ(activeQ), [activeQ]);

  function go(next: { q?: string; type?: string; state?: string }) {
    startTransition(() => router.push(buildUrl({ q, type: activeType, state: activeState, ...next })));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    go({ q });
  }

  const hasFilters = Boolean(activeQ.trim() || activeType || activeState);

  return (
    <div className="space-y-3">
      <form onSubmit={onSubmit} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_180px_180px_auto]">
        <label className="relative block">
          <span className="sr-only">Search suppliers</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Company name, city or stone"
            className={cn(fieldClass, "w-full pl-9")}
          />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <label>
            <span className="sr-only">Supplier type</span>
            <select
              value={activeType}
              onChange={(e) => go({ type: e.target.value })}
              className={cn(fieldClass, "w-full")}
            >
              {SUPPLIER_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">State</span>
            <select
              value={activeState}
              onChange={(e) => go({ state: e.target.value })}
              className={cn(fieldClass, "w-full")}
            >
              {SUPPLIER_STATES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="h-11 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70"
        >
          {isPending ? "Searching…" : "Search"}
        </button>
      </form>

      {hasFilters ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {activeQ.trim() ? (
            <FilterChip label={`“${activeQ.trim()}”`} href={buildUrl({ type: activeType, state: activeState })} />
          ) : null}
          {activeType ? (
            <FilterChip
              label={SUPPLIER_TYPES.find((t) => t.value === activeType)?.label ?? activeType}
              href={buildUrl({ q: activeQ, state: activeState })}
            />
          ) : null}
          {activeState ? <FilterChip label={activeState} href={buildUrl({ q: activeQ, type: activeType })} /> : null}
          <Link href="/suppliers" className="font-medium text-brand-700 hover:underline">
            Clear all
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function FilterChip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 font-medium text-brand-800 hover:bg-brand-100"
    >
      {label}
      <X className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">Remove filter</span>
    </Link>
  );
}
