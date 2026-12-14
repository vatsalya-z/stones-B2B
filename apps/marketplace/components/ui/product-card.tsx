"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, Phone, Send, ShieldCheck } from "lucide-react";
import { cn } from "@stone/ui";
import { getProductFallbackImage, safeStoneImage } from "@/lib/images";
import { StonePlaceholder } from "@/components/ui/stone-placeholder";
import { FavouriteButton } from "@/components/buyer/favourite-button";

export interface ProductCardProps {
  id: string;
  slug: string;
  name: string;
  primaryImage: string | null;
  images?: string[];
  materialType: string | null;
  colour: string | null;
  finish: string | null;
  formName?: string | null;
  cardSpecs?: Array<{ label: string; value: string }>;
  priceType: "fixed" | "starting" | "on_request" | "negotiable" | "range";
  price: number | null;
  currency: string;
  unit: string;
  sellerName: string;
  sellerSlug: string;
  isVerifiedSeller: boolean;
  sellerCity?: string | null;
  sellerState?: string | null;
  sellerYearsInBusiness?: number | null;
  sellerBusinessType?: string | null;
  stoneOrigin: string | null;
  thickness?: number | null;
  length?: number | null;
  width?: number | null;
  minimumOrderQuantity?: number | null;
  stockStatus?: string | null;
  leadTime?: number | null;
  isFavourited?: boolean;
  onToggleFavourite?: (productId: string) => void;
}

function formatUnit(unit: string): string {
  const map: Record<string, string> = {
    sq_ft: "sq.ft.",
    sq_m: "sq.m.",
    metric_ton: "MT",
    ton: "ton",
    piece: "pc",
    slab: "slab",
    box: "box",
    custom: "unit",
  };
  return map[unit] || unit;
}

function formatPrice(
  priceType: ProductCardProps["priceType"],
  price: number | null,
  currency: string,
  unit: string,
) {
  if (priceType === "on_request" || price == null || price <= 0) return null;
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency || "INR",
    maximumFractionDigits: 0,
  }).format(price);
  const prefix = priceType === "starting" || priceType === "range" ? "From " : "";
  return {
    text: `${prefix}${amount}`,
    unit: `/ ${formatUnit(unit)}`,
    negotiable: priceType === "negotiable",
  };
}

export function ProductCard({
  id,
  slug,
  name,
  primaryImage,
  images,
  materialType,
  colour,
  finish,
  formName,
  cardSpecs,
  priceType,
  price,
  currency,
  unit,
  sellerName,
  sellerSlug,
  isVerifiedSeller,
  sellerCity,
  sellerState,
  sellerYearsInBusiness,
  sellerBusinessType,
  stoneOrigin,
  thickness,
  length,
  width,
  minimumOrderQuantity,
  stockStatus,
  leadTime,
  onToggleFavourite,
  isFavourited = false,
}: ProductCardProps) {
  const resolvedFallback = safeStoneImage(primaryImage) ?? getProductFallbackImage(slug, materialType);
  const cleanedImages = (images ?? [])
    .map((img) => safeStoneImage(img))
    .filter((img): img is string => Boolean(img));
  const galleryImages =
    cleanedImages.length > 0 ? cleanedImages : resolvedFallback ? [resolvedFallback] : [];

  const [activeIdx, setActiveIdx] = useState(0);
  const safeIdx = galleryImages.length > 0 ? activeIdx % galleryImages.length : 0;
  const activeImage = galleryImages[safeIdx] ?? null;

  const priceInfo = formatPrice(priceType, price, currency, unit);
  const isTest = name.includes("[TEST]") || slug.startsWith("test-");

  const fallbackSpecRows: Array<{ label: string; value: string }> = [
    formName ? { label: "Form", value: formName } : null,
    thickness && thickness > 0 ? { label: "Thickness", value: `${thickness} mm` } : null,
    length && width && length > 0 && width > 0
      ? { label: "Size", value: `${length} × ${width} mm` }
      : null,
    finish ? { label: "Finish", value: finish } : null,
    colour ? { label: "Color", value: colour } : null,
    minimumOrderQuantity && minimumOrderQuantity > 0
      ? { label: "MOQ", value: `${minimumOrderQuantity} ${formatUnit(unit)}` }
      : null,
  ].filter((row): row is { label: string; value: string } => Boolean(row));

  const specRows = (cardSpecs && cardSpecs.length > 0 ? cardSpecs : fallbackSpecRows).slice(0, 4);
  const locationText =
    [sellerCity, sellerState].filter(Boolean).join(", ") || stoneOrigin || null;

  const stockLabel =
    stockStatus === "in_stock"
      ? "In stock"
      : stockStatus === "made_to_order"
        ? "Made to order"
        : stockStatus === "limited"
          ? "Limited lot"
          : null;

  const stepImage = (delta: number) => {
    if (galleryImages.length <= 1) return;
    setActiveIdx((prev) => (prev + delta + galleryImages.length) % galleryImages.length);
  };

  return (
    <article className="group surface-card hover-lift flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/11] w-full overflow-hidden bg-stone-100 sm:aspect-[4/3]">
        <Link
          href={`/products/${slug}`}
          className="block h-full w-full"
          tabIndex={-1}
          aria-hidden="true"
        >
          {activeImage ? (
            <Image
              src={activeImage}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-105"
              unoptimized={!activeImage.includes(".supabase.co")}
            />
          ) : (
            <StonePlaceholder label={materialType ?? undefined} />
          )}
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-wrap gap-1 sm:left-2.5 sm:top-2.5">
          {isTest ? (
            <span className="rounded-full bg-warn-500 px-2 py-0.5 text-[10px] font-bold text-stone-950 sm:px-2.5 sm:py-1 sm:text-2xs">
              Test listing
            </span>
          ) : null}
          {materialType ? (
            <span className="rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-800 shadow-sm backdrop-blur sm:px-2.5 sm:py-1 sm:text-2xs">
              {materialType}
            </span>
          ) : null}
        </div>

        <div className="absolute right-2 top-2 z-10 sm:right-2.5 sm:top-2.5">
          {onToggleFavourite ? (
            <button
              type="button"
              onClick={() => onToggleFavourite(id)}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition-colors sm:h-8 sm:w-8",
                isFavourited
                  ? "bg-red-600 text-white"
                  : "bg-white/95 text-stone-600 hover:text-red-600",
              )}
              aria-label={isFavourited ? "Remove from saved" : "Save"}
            >
              <svg
                viewBox="0 0 24 24"
                fill={isFavourited ? "currentColor" : "none"}
                strokeWidth={2}
                stroke="currentColor"
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                />
              </svg>
            </button>
          ) : (
            <FavouriteButton productId={id} initialFavourited={isFavourited} variant="overlay" />
          )}
        </div>

        {galleryImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                stepImage(-1);
              }}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 opacity-0 shadow-sm transition-opacity hover:bg-white focus:opacity-100 group-hover:opacity-100 sm:flex"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                stepImage(1);
              }}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-700 opacity-0 shadow-sm transition-opacity hover:bg-white focus:opacity-100 group-hover:opacity-100 sm:flex"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/35 px-1.5 py-1 backdrop-blur-sm">
              {galleryImages.slice(0, 6).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIdx(idx);
                  }}
                  aria-label={`View photo ${idx + 1}`}
                  aria-current={safeIdx === idx ? "true" : undefined}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-colors",
                    safeIdx === idx ? "bg-white" : "bg-white/45 hover:bg-white/80",
                  )}
                />
              ))}
            </div>
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-bold text-stone-800 shadow-sm backdrop-blur sm:bottom-2 sm:right-2 sm:text-2xs">
              <Images className="h-3 w-3 text-brand-700" aria-hidden="true" />+{galleryImages.length - 1}
            </span>
          </>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-4">
        <h3 className="line-clamp-2 text-[13px] font-bold leading-snug text-stone-900 sm:text-[15px]">
          <Link href={`/products/${slug}`} className="hover:text-brand-700">
            {name}
          </Link>
        </h3>

        <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 sm:mt-1.5">
          {priceInfo ? (
            <>
              <span className="text-sm font-bold text-stone-900 sm:text-lg">
                {priceInfo.text}
              </span>
              <span className="text-[11px] text-stone-500 sm:text-sm">{priceInfo.unit}</span>
              {priceInfo.negotiable ? (
                <span className="text-[11px] text-stone-500 sm:text-xs">· negotiable</span>
              ) : null}
            </>
          ) : (
            <>
              <span className="text-xs font-bold text-stone-900 sm:text-sm">
                Price on request
              </span>
              {minimumOrderQuantity && minimumOrderQuantity > 0 ? (
                <span className="block w-full text-[11px] text-stone-500 sm:inline sm:w-auto sm:text-xs">
                  <span className="hidden sm:inline">· </span>MOQ {minimumOrderQuantity}{" "}
                  {formatUnit(unit)}
                </span>
              ) : null}
            </>
          )}
        </p>

        {/* Primary B2B CTA Row */}
        <div className="mt-2 flex items-center gap-1.5 sm:mt-2.5 sm:gap-2">
          <Link
            href={`/request-quote?product=${slug}&supplier=${sellerSlug}`}
            className="inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg bg-brand-700 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-brand-800 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <Send className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span className="truncate sm:hidden">Contact</span>
            <span className="hidden truncate sm:inline">Contact Supplier</span>
          </Link>
          <Link
            href={`/request-quote?product=${slug}&supplier=${sellerSlug}&contact=call`}
            aria-label={`Request call from ${sellerName}`}
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg border border-brand-700 bg-white px-2 text-[11px] font-semibold text-brand-800 transition-colors hover:bg-brand-50 sm:h-9 sm:px-3 sm:text-xs"
          >
            <Phone className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span>Call</span>
          </Link>
        </div>

        {/* 2-Column Structured Specifications Table */}
        {specRows.length > 0 ? (
          <dl className="mt-2 divide-y divide-stone-100 border-t border-stone-100 text-[11px] leading-tight sm:mt-3 sm:text-xs">
            {specRows.map((row, idx) => (
              <div
                key={row.label}
                className={cn(
                  "items-baseline justify-between gap-1.5 py-1 sm:gap-2 sm:py-1.5",
                  idx >= 3 ? "hidden sm:flex" : "flex",
                )}
              >
                <dt className="max-w-[48%] truncate text-stone-500">{row.label}</dt>
                <dd className="min-w-0 truncate text-right font-semibold text-stone-900">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {/* Supplier Trust Footer */}
        <div className="mt-auto border-t border-stone-100 pt-2 text-[11px] sm:pt-2.5 sm:text-xs">
          <Link
            href={`/suppliers/${sellerSlug}`}
            className="block truncate font-semibold text-stone-900 underline decoration-stone-300 underline-offset-2 hover:text-brand-700 hover:decoration-brand-600"
          >
            {sellerName}
          </Link>

          {(locationText || (sellerYearsInBusiness && sellerYearsInBusiness > 0)) ? (
            <p className="mt-0.5 truncate text-[10px] text-stone-500 sm:text-xs">
              {locationText}
              {locationText && sellerYearsInBusiness && sellerYearsInBusiness > 0 ? " · " : ""}
              {sellerYearsInBusiness && sellerYearsInBusiness > 0
                ? `${sellerYearsInBusiness} yrs`
                : ""}
            </p>
          ) : null}

          {(isVerifiedSeller || stockLabel || sellerBusinessType || (leadTime && leadTime > 0)) ? (
            <div className="mt-1 flex items-center justify-between gap-1 sm:mt-1.5 sm:gap-2">
              {isVerifiedSeller ? (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-amber-200/80 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 sm:gap-1 sm:rounded-md sm:text-[11px]">
                  <ShieldCheck className="h-3 w-3 shrink-0 text-amber-600" aria-hidden="true" />
                  <span className="sm:hidden">Verified</span>
                  <span className="hidden sm:inline">Verified Supplier</span>
                </span>
              ) : sellerBusinessType ? (
                <span className="truncate text-[10px] font-medium text-stone-500 sm:text-[11px]">
                  {sellerBusinessType}
                </span>
              ) : null}

              {stockLabel ? (
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] font-medium sm:text-[11px]",
                    stockStatus === "in_stock" ? "text-emerald-700" : "text-stone-600",
                  )}
                >
                  {stockStatus === "in_stock" ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                  ) : null}
                  {stockLabel}
                </span>
              ) : leadTime && leadTime > 0 ? (
                <span className="shrink-0 whitespace-nowrap text-[10px] text-stone-500 sm:text-[11px]">
                  Ships in {leadTime}d
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
