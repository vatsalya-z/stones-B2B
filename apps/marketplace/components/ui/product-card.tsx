"use client";

import Link from "next/link";
import Image from "next/image";
import { cn, VerifiedBadge } from "@stone/ui";
import { getProductFallbackImage, safeStoneImage } from "@/lib/images";
import { StonePlaceholder } from "@/components/ui/stone-placeholder";
import { FavouriteButton } from "@/components/buyer/favourite-button";

export interface ProductCardProps {
  id: string;
  slug: string;
  name: string;
  primaryImage: string | null;
  materialType: string | null;
  colour: string | null;
  finish: string | null;
  priceType: "fixed" | "starting" | "on_request" | "negotiable" | "range";
  price: number | null;
  currency: string;
  unit: string;
  sellerName: string;
  sellerSlug: string;
  isVerifiedSeller: boolean;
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
    metric_ton: "metric ton",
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
  materialType,
  colour,
  finish,
  priceType,
  price,
  currency,
  unit,
  sellerName,
  sellerSlug,
  isVerifiedSeller,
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
  const resolvedImage = safeStoneImage(primaryImage) ?? getProductFallbackImage(slug, materialType);
  const priceInfo = formatPrice(priceType, price, currency, unit);
  const isTest = name.includes("[TEST]") || slug.startsWith("test-");
  const specs = [
    thickness ? `${thickness} mm` : null,
    length && width ? `${length} × ${width} mm` : null,
    finish,
    colour,
  ].filter(Boolean) as string[];

  return (
    <article className="group surface-card hover-lift flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <Link
          href={`/products/${slug}`}
          className="block h-full w-full"
          tabIndex={-1}
          aria-hidden="true"
        >
          {resolvedImage ? (
            <Image
              src={resolvedImage}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-105"
              unoptimized={!resolvedImage.includes(".supabase.co")}
            />
          ) : (
            <StonePlaceholder label={materialType ?? undefined} />
          )}
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1">
          {isTest ? (
            <span className="rounded-full bg-warn-500 px-2.5 py-1 text-2xs font-bold text-stone-950">
              Test listing
            </span>
          ) : null}
          {materialType ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-2xs font-bold uppercase tracking-wide text-brand-800 shadow-sm backdrop-blur">
              {materialType}
            </span>
          ) : null}
        </div>
        <div className="absolute right-3 top-3 z-10">
          {onToggleFavourite ? (
            <button
              type="button"
              onClick={() => onToggleFavourite(id)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-colors",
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
                className="h-4 w-4"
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
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-stone-900 sm:text-base">
          <Link href={`/products/${slug}`} className="hover:text-brand-700">
            {name}
          </Link>
        </h3>

        <p className="mt-1.5">
          {priceInfo ? (
            <>
              <span className="text-base font-bold text-stone-900 sm:text-lg">
                {priceInfo.text}
              </span>{" "}
              <span className="text-xs text-stone-500 sm:text-sm">{priceInfo.unit}</span>
              {priceInfo.negotiable ? (
                <span className="ml-1 text-xs text-stone-500">· negotiable</span>
              ) : null}
            </>
          ) : (
            <span className="text-sm font-semibold text-stone-700">Price on request</span>
          )}
        </p>

        {specs.length > 0 ? (
          <p className="mt-1.5 hidden truncate text-xs text-stone-600 sm:block sm:text-sm">
            {specs.join(" · ")}
          </p>
        ) : null}

        <dl className="mt-1 flex flex-wrap gap-x-3 text-xs text-stone-500">
          {minimumOrderQuantity && minimumOrderQuantity > 0 ? (
            <div>
              <dt className="inline">MOQ </dt>
              <dd className="inline font-medium text-stone-700">
                {minimumOrderQuantity} {formatUnit(unit)}
              </dd>
            </div>
          ) : null}
          {stockStatus === "in_stock" ? (
            <div className="font-medium text-emerald-700">In stock</div>
          ) : null}
          {stockStatus === "made_to_order" ? <div>Made to order</div> : null}
          {leadTime && leadTime > 0 ? (
            <div className="hidden sm:block">Ships in {leadTime} days</div>
          ) : null}
        </dl>

        <div className="mb-3 mt-3 border-t border-stone-100 pt-3 text-xs sm:text-sm">
          <Link
            href={`/suppliers/${sellerSlug}`}
            className="flex min-w-0 items-center gap-1.5 font-medium text-stone-800 hover:text-brand-700"
          >
            <span className="truncate">{sellerName}</span>
            {isVerifiedSeller ? (
              <VerifiedBadge label="Verified" className="shrink-0 px-1.5 text-2xs" />
            ) : null}
          </Link>
          {stoneOrigin ? (
            <p className="mt-0.5 hidden truncate text-stone-500 sm:block">{stoneOrigin}</p>
          ) : null}
        </div>

        <Link
          href={`/request-quote?product=${slug}&supplier=${sellerSlug}`}
          className="group/btn mt-auto inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand-50 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-600 hover:text-white"
        >
          Get best price
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5"
            aria-hidden="true"
          >
            <path
              d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
    </article>
  );
}
