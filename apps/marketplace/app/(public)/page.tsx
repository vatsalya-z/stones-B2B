import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ClipboardList, FileText, MessageSquare } from "lucide-react";
import { getPortalUrl } from "@stone/utils";
import { getProducts, getFeaturedSellers } from "@/lib/db";
import { getCurrentUserFavouriteIds } from "@/features/buyer/queries";
import { MAIN_STONE_CATEGORIES, STONE_HUBS_INDIA } from "@/lib/stone-catalogue";
import { HeaderSearch } from "@/components/search/header-search";
import { ProductCard } from "@/components/ui/product-card";
import { SupplierCard } from "@/components/ui/supplier-card";
import { ProjectApplicationGrid } from "@/components/home/project-application-grid";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";

export const metadata: Metadata = {
  title: {
    absolute: "StonesDekho — Buy Natural Stone Direct from Indian Suppliers",
  },
  description:
    "Find marble, granite, sandstone, limestone and slate from Indian quarries, processors and exporters. Compare listings, post your requirement and get quotes directly from suppliers.",
  alternates: { canonical: "/" },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "StonesDekho — Natural Stone Marketplace of India",
    description:
      "Find marble, granite, sandstone and more from Indian stone suppliers. Post one requirement and get quotes directly.",
    url: "/",
    type: "website",
  },
};

const POPULAR_SEARCHES = [
  "Makrana marble",
  "Kota stone",
  "Black granite",
  "Dholpur sandstone",
  "Kishangarh marble",
  "Jaisalmer yellow",
];

const BUYING_STEPS = [
  {
    icon: ClipboardList,
    title: "Post your requirement",
    body: "Stone, size, thickness, finish, quantity and delivery city. Takes about two minutes.",
  },
  {
    icon: FileText,
    title: "Get quotes",
    body: "Suppliers who stock it send you prices. Compare them side by side in your account.",
  },
  {
    icon: MessageSquare,
    title: "Talk and order",
    body: "Ask for samples or photos, agree terms and place the order with the supplier you choose.",
  },
];

function SectionHeading({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-[28px]">{title}</h2>
        {description ? <p className="mt-1.5 text-stone-600">{description}</p> : null}
      </div>
      {href && linkLabel ? (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
          {linkLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export default async function HomePage() {
  const [{ products }, favouriteIds, featuredSellers] = await Promise.all([
    getProducts({ page: 1, pageSize: 8 }),
    getCurrentUserFavouriteIds(),
    getFeaturedSellers(4),
  ]);

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://stonesdekho.com/#website",
    name: "StonesDekho",
    url: "https://stonesdekho.com",
    description: "Natural stone marketplace connecting buyers with Indian quarries, processors and exporters.",
    publisher: { "@id": "https://stonesdekho.com/#organization" },
    potentialAction: {
      "@type": "SearchAction",
      target: "https://stonesdekho.com/products?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://stonesdekho.com/#organization",
    name: "StonesDekho",
    url: "https://stonesdekho.com",
    logo: "https://stonesdekho.com/brand/stonesdekho-logo-512.png",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "trade@stonesdekho.com",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />

      {/* Hero */}
      <section className="border-b border-stone-200 bg-stone-50">
        <div className="container-wide grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:py-16">
          <div>
            <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-tight text-stone-900 sm:text-5xl">
              Buy natural stone direct from Indian suppliers
            </h1>
            <p className="mt-4 max-w-xl text-base text-stone-600 sm:text-lg">
              Marble, granite, sandstone and more from quarries, processors and exporters. Search listings, or
              post one requirement and get quotes from suppliers.
            </p>
            <div className="mt-7 hidden max-w-2xl lg:block">
              <Suspense fallback={<div className="h-14 rounded-lg border border-stone-300 bg-white" />}>
                <HeaderSearch size="lg" />
              </Suspense>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm lg:mt-4">
              <span className="text-stone-500">Popular:</span>
              {POPULAR_SEARCHES.map((term) => (
                <Link
                  key={term}
                  href={`/products?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-stone-300 bg-white px-3 py-1 text-stone-700 hover:border-brand-600 hover:text-brand-700"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
          <div className="relative hidden aspect-[5/4] overflow-hidden rounded-xl bg-stone-200 lg:block">
            <Image
              src="/images/backgrounds/stone-showroom-cta.jpg"
              alt="Polished stone slabs on display"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 1px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 sm:py-16">
        <div className="container-wide">
          <SectionHeading
            title="Browse by stone"
            description="Slabs, tiles, blocks and finished products in every major Indian stone."
            href="/categories"
            linkLabel="All categories"
          />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {MAIN_STONE_CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="group block overflow-hidden rounded-lg border border-stone-200 bg-white hover:shadow-card-hover"
                >
                  <span className="relative block aspect-[4/3] bg-stone-200">
                    <Image
                      src={cat.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="block p-3">
                    <span className="block font-semibold text-stone-900 group-hover:text-brand-700">{cat.name}</span>
                    <span className="mt-0.5 block truncate text-xs text-stone-500">{cat.examples}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Latest listings */}
      <section className="border-t border-stone-200 bg-stone-50 py-12 sm:py-16">
        <div className="container-wide">
          <SectionHeading
            title="Latest listings"
            description="Recently added products from suppliers on StonesDekho."
            href="/products"
            linkLabel="See all products"
          />
          {products.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {products.map((p) => (
                <li key={p.id} className="h-full">
                  <ProductCard
                    id={p.id}
                    slug={p.slug}
                    name={p.name}
                    primaryImage={p.primaryImage}
                    materialType={p.materialType}
                    colour={p.colour}
                    finish={p.finish}
                    priceType={p.priceType}
                    price={p.price}
                    currency={p.currency}
                    unit={p.unit}
                    sellerName={p.sellerName}
                    sellerSlug={p.sellerSlug}
                    isVerifiedSeller={p.isVerifiedSeller}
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
          ) : (
            <div className="rounded-lg border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
              <p className="text-lg font-semibold text-stone-900">New listings are being added</p>
              <p className="mx-auto mt-1 max-w-md text-stone-600">
                Tell us what you need and we will pass your requirement to suppliers who stock it.
              </p>
              <Link
                href="/request-quote"
                className="mt-5 inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
              >
                Post your requirement
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-12 sm:py-16">
        <div className="container-wide">
          <SectionHeading title="How buying works" description="Free for buyers. You deal with the supplier directly." />
          <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
            {BUYING_STEPS.map((step, idx) => (
              <li key={step.title} className="rounded-lg border border-stone-200 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-stone-500">Step {idx + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-stone-900">{step.title}</h3>
                <p className="mt-1.5 text-stone-600">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <Link
              href="/request-quote"
              className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
            >
              Post a requirement
            </Link>
          </div>
        </div>
      </section>

      {/* Stone hubs */}
      <section className="border-t border-stone-200 bg-stone-50 py-12 sm:py-16">
        <div className="container-wide">
          <SectionHeading
            title="Source from India's stone hubs"
            description="Find stone from the towns where it is quarried and cut."
            href="/suppliers"
            linkLabel="All suppliers"
          />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {STONE_HUBS_INDIA.map((hub) => (
              <li key={hub.name}>
                <Link
                  href={`/products?location=${encodeURIComponent(hub.name)}`}
                  className="block h-full rounded-lg border border-stone-200 bg-white p-4 hover:border-brand-600"
                >
                  <span className="block font-semibold text-stone-900">{hub.name}</span>
                  <span className="block text-xs text-stone-500">{hub.state}</span>
                  <span className="mt-2 block text-sm text-stone-700">{hub.knownFor}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Suppliers (only real, published sellers) */}
      {featuredSellers.length > 0 ? (
        <section className="py-12 sm:py-16">
          <div className="container-wide">
            <SectionHeading
              title="Suppliers on StonesDekho"
              description="Quarry owners, processors and exporters you can contact directly."
              href="/suppliers"
              linkLabel="See all suppliers"
            />
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {featuredSellers.map((s) => (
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
          </div>
        </section>
      ) : null}

      <ProjectApplicationGrid />

      {/* Seller band */}
      <section className="bg-brand-800 text-white">
        <div className="container-wide flex flex-col items-start justify-between gap-6 py-12 sm:py-14 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Sell stone on StonesDekho</h2>
            <p className="mt-2 text-brand-100">
              List your slabs, tiles and blocks, receive buyer requirements and send quotations from one dashboard.
            </p>
          </div>
          <a
            href={getPortalUrl("seller", "/register")}
            className="inline-flex h-12 shrink-0 items-center rounded-lg bg-sand-300 px-6 font-semibold text-stone-950 hover:bg-sand-200"
          >
            Register as a supplier
          </a>
        </div>
      </section>
    </div>
  );
}
