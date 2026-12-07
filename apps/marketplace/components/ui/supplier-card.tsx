import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, ShieldCheck, Package } from "lucide-react";
import { getSupplierFallbackLogo, getSupplierFallbackCover } from "@/lib/images";

export interface SupplierCardProps {
  id: string;
  slug: string;
  businessName: string;
  businessType: string;
  logoUrl: string | null;
  coverImageUrl?: string | null;
  city: string | null;
  state: string | null;
  description: string | null;
  yearsInBusiness: number | null;
  verifiedAt: string | null;
  productCount?: number;
  materialCapabilities?: string[];
}

function LogoFallback({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="flex h-full w-full items-center justify-center rounded-md bg-brand-800 text-sm font-bold text-sand-300">
      {initials}
    </div>
  );
}

export function SupplierCard({
  slug,
  businessName,
  businessType,
  logoUrl,
  coverImageUrl,
  city,
  state,
  description,
  yearsInBusiness,
  verifiedAt,
  productCount,
  materialCapabilities,
}: SupplierCardProps) {
  const location = [city, state].filter(Boolean).join(", ");
  const isVerified = Boolean(verifiedAt);
  const resolvedLogo = logoUrl || getSupplierFallbackLogo(slug);
  const resolvedCover = coverImageUrl || getSupplierFallbackCover(slug, businessType);
  const formattedType = businessType.replace(/_/g, " ");

  const typeLabel = formattedType.charAt(0).toUpperCase() + formattedType.slice(1);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-shadow hover:shadow-card-hover">
      <div className="relative h-24 w-full shrink-0 overflow-hidden bg-stone-200 sm:h-28">
        <Image
          src={resolvedCover}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
          className="object-cover"
          unoptimized={!resolvedCover.includes(".supabase.co")}
        />
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="-mt-9 mb-2 flex items-end justify-between sm:-mt-10">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 border-white bg-white shadow-sm sm:h-14 sm:w-14">
            {resolvedLogo ? (
              <Image
                src={resolvedLogo}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
                unoptimized={!resolvedLogo.includes(".supabase.co")}
              />
            ) : (
              <LogoFallback name={businessName} />
            )}
          </div>
        </div>

        <h3 className="line-clamp-1 text-sm font-semibold text-stone-900 sm:text-base" title={businessName}>
          <Link href={`/suppliers/${slug}`} className="hover:text-brand-700">
            {businessName}
          </Link>
        </h3>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600 sm:text-sm">
          <span>{typeLabel}</span>
          {isVerified ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Verified
            </span>
          ) : null}
        </p>

        <ul className="mt-2 space-y-1 text-xs text-stone-600 sm:text-sm">
          {location ? (
            <li className="flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-hidden="true" />
              <span className="truncate">{location}</span>
            </li>
          ) : null}
          {yearsInBusiness !== null && yearsInBusiness > 0 ? (
            <li className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-hidden="true" />
              {yearsInBusiness} years in business
            </li>
          ) : null}
          {productCount !== undefined && productCount > 0 ? (
            <li className="flex items-center gap-1.5">
              <Package className="h-3.5 w-3.5 shrink-0 text-stone-400" aria-hidden="true" />
              {productCount} {productCount === 1 ? "product" : "products"} listed
            </li>
          ) : null}
        </ul>

        {materialCapabilities && materialCapabilities.length > 0 ? (
          <p className="mt-2 line-clamp-1 text-xs text-stone-500">{materialCapabilities.join(" · ")}</p>
        ) : null}

        {description ? (
          <p className="mt-2 hidden line-clamp-2 text-sm text-stone-600 sm:block">{description}</p>
        ) : null}

        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <Link
            href={`/suppliers/${slug}`}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-stone-300 text-sm font-semibold text-stone-800 hover:bg-stone-50"
          >
            View
          </Link>
          <Link
            href={`/request-quote?supplier=${encodeURIComponent(slug)}`}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Get quote
          </Link>
        </div>
      </div>
    </article>
  );
}
