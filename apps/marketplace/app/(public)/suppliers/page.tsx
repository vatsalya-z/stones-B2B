import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { FacetLines } from "@/components/brand/decor";
import { Suspense } from "react";
import Link from "next/link";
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
        url: "https://www.stonesdekho.com/suppliers",
        numberOfItems: sellers.length,
        itemListElement: sellers.map((s, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: s.businessName,
          url: `https://www.stonesdekho.com/suppliers/${s.slug}`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.stonesdekho.com" },
          { "@type": "ListItem", position: 2, name: "Suppliers", item: "https://www.stonesdekho.com/suppliers" },
        ],
      },
    ],
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(suppliersJsonLd) }} />

      <PageHero
        compactOnMobile
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Suppliers" }]}
        eyebrow="Supplier directory"
        title={heading}
        description="Quarries, processors and exporters you can contact directly."
        actions={
          <Link href="/request-quote" className="btn-secondary">
            Post a requirement
          </Link>
        }
      >
        <Suspense>
          <SupplierFilterBar />
        </Suspense>
      </PageHero>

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
          <div className="surface-card mx-auto max-w-lg px-6 py-12 text-center">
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
                  className="btn-secondary"
                >
                  Clear filters
                </Link>
              ) : null}
              <Link
                href="/request-quote"
                className="btn-primary"
              >
                Post a requirement
              </Link>
            </div>
          </div>
        )}
      </div>

      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-8xl overflow-hidden rounded-4xl bg-brand-800 px-6 py-10 text-white sm:px-12 sm:py-12">
          <FacetLines className="text-white/[0.07]" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h2 className="type-h2 text-white">Do you sell natural stone?</h2>
              <p className="mt-2 text-brand-100">List your products and get enquiries from buyers across India.</p>
            </div>
            <a href={sellerRegisterUrl} className="btn-accent btn-lg group shrink-0">
              Register as a supplier
              <ArrowRight className="btn-arrow" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
