import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Breadcrumb } from "@stone/ui";
import { getPortalUrl } from "@stone/utils";
import { SupplierCard } from "@/components/ui/supplier-card";
import { Pagination } from "@/components/ui/pagination";
import { getPublicSellers } from "@/lib/db";
import { SupplierFilterBar } from "@/components/suppliers/supplier-filter-bar";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";

export const metadata: Metadata = {
  title: "Natural Stone Suppliers in India – Quarries, Processors & Exporters",
  description:
    "Find Indian natural stone suppliers: marble, granite, sandstone and limestone quarry owners, processors and exporters. Contact suppliers directly and compare quotes.",
  alternates: {
    canonical: "/suppliers",
  },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "Natural Stone Suppliers in India | StonesDekho",
    description:
      "Quarry owners, processors and exporters of marble, granite, sandstone and more. Contact suppliers directly.",
    url: "/suppliers",
    type: "website",
  },
};

interface SuppliersPageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;
    state?: string;
    page?: string;
  }>;
}

export default async function SuppliersPage({ searchParams }: SuppliersPageProps) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const { sellers, total, totalPages } = await getPublicSellers({
    q: sp.q,
    type: sp.type,
    state: sp.state,
    page,
    pageSize: 16,
  });

  const hasActiveFilters = Boolean(sp.q?.trim() || sp.type || sp.state);
  const sellerRegisterUrl = getPortalUrl("seller", "/register");

  const heading = sp.q?.trim()
    ? `Suppliers matching “${sp.q.trim()}”`
    : sp.state
      ? `Stone suppliers in ${sp.state}`
      : "Natural stone suppliers";

  const suppliersJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Natural stone suppliers in India",
        url: "https://stonesdekho.com/suppliers",
        numberOfItems: sellers.length,
        itemListElement: sellers.map((s, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: s.businessName,
          url: `https://stonesdekho.com/suppliers/${s.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://stonesdekho.com" },
          { "@type": "ListItem", position: 2, name: "Suppliers", item: "https://stonesdekho.com/suppliers" },
        ],
      },
    ],
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(suppliersJsonLd) }} />

      <div className="border-b border-stone-200 bg-stone-50">
        <div className="container-wide py-6 sm:py-8">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Suppliers" }]} />
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">{heading}</h1>
              <p className="mt-2 text-sm text-stone-600 sm:text-base">
                Quarry owners, processors, manufacturers and exporters. Open a profile to see their products and
                contact them directly.
              </p>
            </div>
            <Link
              href="/request-quote"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-stone-100"
            >
              Post a requirement
            </Link>
          </div>
          <div className="mt-5">
            <Suspense>
              <SupplierFilterBar />
            </Suspense>
          </div>
        </div>
      </div>

      <div className="container-wide py-6 sm:py-8">
        {sellers.length > 0 ? (
          <>
            <p className="mb-4 text-sm text-stone-600">
              <span className="font-semibold text-stone-900">{total.toLocaleString("en-IN")}</span>{" "}
              {total === 1 ? "supplier" : "suppliers"}
            </p>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sellers.map((s) => (
                <li key={s.id} className="h-full">
                  <SupplierCard
                    id={s.id}
                    slug={s.slug}
                    businessName={s.businessName}
                    businessType={s.businessType}
                    logoUrl={s.logoUrl}
                    coverImageUrl={s.coverImageUrl}
                    city={s.city}
                    state={s.state}
                    description={s.description}
                    yearsInBusiness={s.yearsInBusiness}
                    verifiedAt={s.verifiedAt}
                    productCount={s.productCount}
                    materialCapabilities={s.materialCapabilities}
                  />
                </li>
              ))}
            </ul>
            {totalPages > 1 ? (
              <div className="pt-8">
                <Suspense>
                  <Pagination page={page} totalPages={totalPages} baseUrl="/suppliers" searchParams={sp} />
                </Suspense>
              </div>
            ) : null}
          </>
        ) : (
          <div className="mx-auto max-w-lg rounded-lg border border-stone-200 bg-stone-50 px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-stone-900">
              {hasActiveFilters ? "No suppliers match these filters" : "Supplier profiles are coming soon"}
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              {hasActiveFilters
                ? "Try a different name, city or state, or clear the filters."
                : "We are adding suppliers now. Post your requirement and we will share it with suppliers who deal in that stone."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {hasActiveFilters ? (
                <Link
                  href="/suppliers"
                  className="inline-flex h-10 items-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-stone-100"
                >
                  Clear filters
                </Link>
              ) : null}
              <Link
                href="/request-quote"
                className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Post a requirement
              </Link>
            </div>
          </div>
        )}
      </div>

      <section className="bg-brand-800 text-white">
        <div className="container-wide flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold sm:text-2xl">Do you sell natural stone?</h2>
            <p className="mt-2 text-sm text-brand-100 sm:text-base">
              Create a supplier profile, list your products and get enquiries from buyers across India.
            </p>
          </div>
          <a
            href={sellerRegisterUrl}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-brand-800 hover:bg-sand-50"
          >
            Register as a supplier
          </a>
        </div>
      </section>
    </div>
  );
}
