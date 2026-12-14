import { Suspense } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/ui/product-card";
import { Pagination } from "@/components/ui/pagination";
import { ProductFilterSidebar, ProductResultsBar, type ProductFilterGroups } from "@/components/products/product-filters";
import type { getActiveCategories, getProducts } from "@/lib/db";

export const MATERIAL_OPTIONS = [
  { value: "Sandstone", label: "Sandstone" },
  { value: "Marble", label: "Marble" },
  { value: "Granite", label: "Granite" },
  { value: "Onyx", label: "Onyx" },
  { value: "Semi Precious Stone", label: "Semi-precious" },
  { value: "Travertine", label: "Travertine" },
  { value: "Slate Stone", label: "Slate" },
  { value: "Limestone", label: "Limestone" },
  { value: "Pebbles", label: "Pebbles" },
];

export const COLOUR_OPTIONS = [
  { value: "White", label: "White" },
  { value: "Black", label: "Black" },
  { value: "Beige", label: "Beige / Cream" },
  { value: "Grey", label: "Grey" },
  { value: "Brown", label: "Brown" },
  { value: "Green", label: "Green" },
  { value: "Red", label: "Red / Pink" },
  { value: "Yellow", label: "Yellow / Gold" },
];

export const FINISH_OPTIONS = [
  { value: "Polished", label: "Polished" },
  { value: "Honed", label: "Honed" },
  { value: "Flamed", label: "Flamed" },
  { value: "Leathered", label: "Leathered" },
  { value: "Bush Hammered", label: "Bush Hammered" },
  { value: "Sandblasted", label: "Sandblasted" },
  { value: "Natural Cleft", label: "Natural Cleft" },
];

export const ORIGIN_OPTIONS = [
  { value: "Makrana", label: "Makrana, Rajasthan" },
  { value: "Ongole", label: "Ongole, Andhra Pradesh" },
  { value: "Dholpur", label: "Dholpur, Rajasthan" },
  { value: "Kota", label: "Kota, Rajasthan" },
  { value: "Rewari", label: "Kund / Rewari, Haryana" },
  { value: "Rajasthan", label: "Rajasthan (any)" },
  { value: "Andhra Pradesh", label: "Andhra Pradesh" },
  { value: "Gujarat", label: "Gujarat" },
  { value: "Karnataka", label: "Karnataka" },
];

export const THICKNESS_OPTIONS = [
  { value: "15", label: "15 mm" },
  { value: "16", label: "16 mm" },
  { value: "18", label: "18 mm" },
  { value: "20", label: "20 mm" },
  { value: "22", label: "22 mm" },
  { value: "25", label: "25 mm" },
  { value: "30", label: "30 mm" },
];

export const STOCK_STATUS_OPTIONS = [
  { value: "in_stock", label: "In stock" },
  { value: "made_to_order", label: "Made to order" },
];

export interface ProductsCatalogSectionProps {
  categories: Awaited<ReturnType<typeof getActiveCategories>>;
  products: Awaited<ReturnType<typeof getProducts>>["products"];
  total: number;
  totalPages: number;
  page: number;
  searchParams: {
    q?: string;
    location?: string;
    category?: string;
    material?: string | string[];
    colour?: string | string[];
    finish?: string | string[];
    origin?: string | string[];
    thickness?: string | string[];
    stockStatus?: string | string[];
    minPrice?: string;
    maxPrice?: string;
    verified?: string;
    sort?: string;
    page?: string;
  };
  favouriteIds: Set<string>;
  baseUrl?: string;
}

export function ProductsCatalogSection({
  categories,
  products,
  total,
  totalPages,
  page,
  searchParams,
  favouriteIds,
  baseUrl = "/products",
}: ProductsCatalogSectionProps) {
  const groups: ProductFilterGroups = {
    categories: categories.map((c) => ({ value: c.slug, label: c.name })),
    materials: MATERIAL_OPTIONS,
    colours: COLOUR_OPTIONS,
    finishes: FINISH_OPTIONS,
    origins: ORIGIN_OPTIONS,
    thicknesses: THICKNESS_OPTIONS,
    stockStatuses: STOCK_STATUS_OPTIONS,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
      <Suspense fallback={<div className="hidden lg:block" />}>
        <ProductFilterSidebar groups={groups} />
      </Suspense>

      <div className="min-w-0">
        <Suspense fallback={<div className="h-14 border-b border-stone-200" />}>
          <ProductResultsBar total={total} groups={groups} />
        </Suspense>

        {products.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
            <p className="text-lg font-semibold text-stone-900">No products match these filters</p>
            <p className="mx-auto mt-1 max-w-md text-stone-600">
              Try removing a filter, or post your requirement and suppliers who stock it can send you a quote.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={baseUrl}
                className="btn-secondary"
              >
                Clear filters
              </Link>
              <Link
                href="/request-quote"
                className="btn-primary"
              >
                Post your requirement
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
              {products.map((p) => (
                <li key={p.id} className="h-full">
                  <ProductCard
                    id={p.id}
                    slug={p.slug}
                    name={p.name}
                    primaryImage={p.primaryImage}
                    images={p.images}
                    materialType={p.materialType}
                    colour={p.colour}
                    finish={p.finish}
                    formName={p.formName}
                    cardSpecs={p.cardSpecs}
                    priceType={p.priceType}
                    price={p.price}
                    currency={p.currency}
                    unit={p.unit}
                    sellerName={p.sellerName}
                    sellerSlug={p.sellerSlug}
                    isVerifiedSeller={p.isVerifiedSeller}
                    sellerCity={p.sellerCity}
                    sellerState={p.sellerState}
                    sellerYearsInBusiness={p.sellerYearsInBusiness}
                    sellerBusinessType={p.sellerBusinessType}
                    stoneOrigin={p.stoneOrigin}
                    thickness={p.thickness}
                    length={p.length}
                    width={p.width}
                    minimumOrderQuantity={p.minimumOrderQuantity}
                    stockStatus={p.stockStatus}
                    leadTime={p.leadTime}
                    isFavourited={favouriteIds.has(p.id)}
                  />
                </li>
              ))}
            </ul>
            <div className="pt-8">
              <Pagination page={page} totalPages={totalPages} baseUrl={baseUrl} searchParams={searchParams} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
