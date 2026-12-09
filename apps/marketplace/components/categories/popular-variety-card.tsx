import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { BrandMark } from "@stone/ui";
import type { PopularVariety } from "@/lib/stone-guides";

interface PopularVarietyCardProps {
  variety: PopularVariety;
  category: string;
  quoteHref: string;
  listingsHref: string;
}

/**
 * A well-known stone of this category, shown as a product-style card. It is
 * general information, not a supplier listing: no price, and the button opens
 * the requirement form so suppliers who deal in it can quote.
 */
export function PopularVarietyCard({ variety, category, quoteHref, listingsHref }: PopularVarietyCardProps) {
  return (
    <article className="surface-card grid overflow-hidden sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="relative aspect-[4/3] bg-brand-800 sm:aspect-auto sm:min-h-[260px]">
        {variety.image ? (
          <Image
            src={variety.image}
            alt={`${variety.name} — representative photo`}
            fill
            sizes="(min-width: 640px) 40vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-700 to-brand-950">
            <BrandMark bare size={88} className="opacity-90" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand-800">
          Popular {category.toLowerCase()}
        </span>
      </div>
      <div className="flex flex-col p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-stone-900 sm:text-xl">{variety.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-600">
          <MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" />
          {variety.origin}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-stone-700">{variety.about}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {variety.formats.map((f) => (
            <li key={f} className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700">
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row sm:items-center">
          <p className="text-sm font-semibold text-stone-900 sm:mr-auto">Price on request</p>
          <Link href={listingsHref} className="btn-secondary btn-sm">
            See listings
          </Link>
          <Link href={quoteHref} className="btn-primary btn-sm group">
            Get quotes
            <ArrowRight className="btn-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
