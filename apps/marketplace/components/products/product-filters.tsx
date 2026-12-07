"use client";

import { useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@stone/ui";

export interface FilterOption {
  value: string;
  label: string;
}

export interface ProductFilterGroups {
  categories: FilterOption[];
  materials: FilterOption[];
  colours: FilterOption[];
  finishes: FilterOption[];
  origins: FilterOption[];
  thicknesses: FilterOption[];
  stockStatuses: FilterOption[];
}

const MULTI_PARAMS = ["material", "colour", "finish", "origin", "thickness", "stockStatus"] as const;

const SORT_OPTIONS: FilterOption[] = [
  { value: "", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name_asc", label: "Name: A to Z" },
];

function useFilterUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function push(mutate: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return { searchParams, push, pathname };
}

function CheckboxGroup({
  title,
  param,
  options,
}: {
  title: string;
  param: string;
  options: FilterOption[];
}) {
  const { searchParams, push } = useFilterUrl();
  const selected = searchParams.getAll(param);
  if (options.length === 0) return null;

  return (
    <fieldset className="border-b border-stone-200 py-4">
      <legend className="mb-2 text-sm font-semibold text-stone-900">{title}</legend>
      <div className="max-h-56 space-y-1 overflow-y-auto">
        {options.map((option) => {
          const checked = selected.includes(option.value);
          return (
            <label key={option.value} className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) =>
                  push((params) => {
                    const values = params.getAll(param).filter((v) => v !== option.value);
                    params.delete(param);
                    if (e.target.checked) values.push(option.value);
                    values.forEach((v) => params.append(param, v));
                  })
                }
                className="h-4 w-4 rounded border-stone-300 accent-brand-600"
              />
              <span className={checked ? "font-medium text-stone-900" : undefined}>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function PriceRange() {
  const { searchParams, push } = useFilterUrl();
  const [min, setMin] = useState(searchParams.get("minPrice") ?? "");
  const [max, setMax] = useState(searchParams.get("maxPrice") ?? "");

  useEffect(() => {
    setMin(searchParams.get("minPrice") ?? "");
    setMax(searchParams.get("maxPrice") ?? "");
  }, [searchParams]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    push((params) => {
      if (min) params.set("minPrice", min);
      else params.delete("minPrice");
      if (max) params.set("maxPrice", max);
      else params.delete("maxPrice");
    });
  }

  return (
    <form onSubmit={onSubmit} className="border-b border-stone-200 py-4">
      <p className="mb-2 text-sm font-semibold text-stone-900">Price (₹ per unit)</p>
      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Min"
          value={min}
          onChange={(e) => setMin(e.target.value)}
          className="h-10 w-full min-w-0 rounded-lg border border-stone-300 px-3 text-sm focus:border-brand-600 focus:outline-none"
          aria-label="Minimum price"
        />
        <span className="text-stone-400">–</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Max"
          value={max}
          onChange={(e) => setMax(e.target.value)}
          className="h-10 w-full min-w-0 rounded-lg border border-stone-300 px-3 text-sm focus:border-brand-600 focus:outline-none"
          aria-label="Maximum price"
        />
        <button
          type="submit"
          className="h-10 shrink-0 rounded-lg border border-stone-300 px-3 text-sm font-semibold text-stone-800 hover:bg-stone-50"
        >
          Go
        </button>
      </div>
    </form>
  );
}

function FilterPanel({ groups }: { groups: ProductFilterGroups }) {
  const { searchParams, push } = useFilterUrl();
  const category = searchParams.get("category") ?? "";
  const verified = searchParams.get("verified") === "true";

  return (
    <div>
      {groups.categories.length > 0 ? (
        <fieldset className="border-b border-stone-200 pb-4">
          <legend className="mb-2 text-sm font-semibold text-stone-900">Category</legend>
          <div className="max-h-64 space-y-0.5 overflow-y-auto">
            {[{ value: "", label: "All categories" }, ...groups.categories].map((option) => (
              <button
                key={option.value || "all"}
                type="button"
                onClick={() =>
                  push((params) => {
                    if (option.value) params.set("category", option.value);
                    else params.delete("category");
                  })
                }
                className={cn(
                  "block w-full rounded-md px-2 py-1.5 text-left text-sm",
                  category === option.value
                    ? "bg-brand-50 font-semibold text-brand-800"
                    : "text-stone-700 hover:bg-stone-100",
                )}
                aria-pressed={category === option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="border-b border-stone-200 py-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-stone-800">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) =>
              push((params) => {
                if (e.target.checked) params.set("verified", "true");
                else params.delete("verified");
              })
            }
            className="h-4 w-4 rounded border-stone-300 accent-brand-600"
          />
          Verified suppliers only
        </label>
      </div>

      <CheckboxGroup title="Stone" param="material" options={groups.materials} />
      <PriceRange />
      <CheckboxGroup title="Thickness" param="thickness" options={groups.thicknesses} />
      <CheckboxGroup title="Finish" param="finish" options={groups.finishes} />
      <CheckboxGroup title="Colour" param="colour" options={groups.colours} />
      <CheckboxGroup title="Origin" param="origin" options={groups.origins} />
      <CheckboxGroup title="Availability" param="stockStatus" options={groups.stockStatuses} />
    </div>
  );
}

function countActive(searchParams: URLSearchParams) {
  let n = 0;
  for (const p of MULTI_PARAMS) n += searchParams.getAll(p).length;
  if (searchParams.get("category")) n += 1;
  if (searchParams.get("verified") === "true") n += 1;
  if (searchParams.get("minPrice") || searchParams.get("maxPrice")) n += 1;
  return n;
}

/** Left column on desktop. */
export function ProductFilterSidebar({ groups }: { groups: ProductFilterGroups }) {
  const { searchParams, pathname } = useFilterUrl();
  const router = useRouter();
  const active = countActive(searchParams);

  return (
    <aside aria-label="Filters" className="hidden lg:block">
      <div className="flex items-center justify-between pb-3">
        <h2 className="text-base font-semibold text-stone-900">Filters</h2>
        {active > 0 ? (
          <button
            type="button"
            onClick={() => {
              const q = searchParams.get("q");
              router.push(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });
            }}
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            Clear all
          </button>
        ) : null}
      </div>
      <FilterPanel groups={groups} />
    </aside>
  );
}

/** Results bar: count, mobile filter button, sort. */
export function ProductResultsBar({ total, groups }: { total: number; groups: ProductFilterGroups }) {
  const { searchParams, push } = useFilterUrl();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const active = countActive(searchParams);
  const sort = searchParams.get("sort") ?? "";

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <p className="text-sm text-stone-600">
          <span className="font-semibold text-stone-900">{total.toLocaleString("en-IN")}</span>{" "}
          {total === 1 ? "product" : "products"}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-800 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
            {active > 0 ? (
              <span className="rounded-full bg-brand-600 px-1.5 text-xs font-bold text-white">{active}</span>
            ) : null}
          </button>
          <label className="flex items-center gap-2 text-sm text-stone-600">
            <span className="hidden sm:inline">Sort by</span>
            <select
              value={sort}
              onChange={(e) =>
                push((params) => {
                  if (e.target.value) params.set("sort", e.target.value);
                  else params.delete("sort");
                })
              }
              className="h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm font-medium text-stone-800 focus:border-brand-600 focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-stone-950/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-xl bg-white">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
              <h2 className="text-base font-semibold text-stone-900">Filters</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-3">
              <FilterPanel groups={groups} />
            </div>
            <div className="border-t border-stone-200 p-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="h-11 w-full rounded-lg bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Show {total.toLocaleString("en-IN")} {total === 1 ? "product" : "products"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
