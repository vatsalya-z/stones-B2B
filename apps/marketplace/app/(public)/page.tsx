import { Suspense } from "react";
import { StonePlaceholder } from "@/components/ui/stone-placeholder";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ClipboardList, FileText, MapPin, MessageSquare } from "lucide-react";
import { getPortalUrl } from "@stone/utils";
import { getProducts, getFeaturedSellers } from "@/lib/db";
import { getCurrentUserFavouriteIds } from "@/features/buyer/queries";
import { MAIN_STONE_CATEGORIES, STONE_HUBS_INDIA } from "@/lib/stone-catalogue";
import { HeaderSearch } from "@/components/search/header-search";
import { ProductCard } from "@/components/ui/product-card";
import { SupplierCard } from "@/components/ui/supplier-card";
import { ProjectApplicationGrid } from "@/components/home/project-application-grid";
import { CurveEdge, DotGrid, Eyebrow, FacetLines, VeinLines } from "@/components/brand/decor";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";
import { BRAND_COPY } from "@stone/utils";

export const metadata: Metadata = {
  title: {
    absolute: BRAND_COPY.title,
  },
  description: BRAND_COPY.description,
  alternates: { canonical: "/" },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: BRAND_COPY.title,
    description: BRAND_COPY.description,
    url: "/",
    type: "website",
  },
};

const POPULAR_SEARCHES = ["Makrana marble", "Kota stone", "Black granite", "Dholpur sandstone", "Jaisalmer yellow"];

const BUYING_STEPS = [
  { icon: ClipboardList, title: "Post a requirement", body: "Stone, size, quantity and city." },
  { icon: FileText, title: "Compare quotes", body: "Suppliers send prices to your account." },
  { icon: MessageSquare, title: "Deal directly", body: "Ask for samples, agree terms, order." },
];

function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  dark?: boolean;
}) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div className="max-w-2xl">
        {eyebrow ? <Eyebrow className={dark ? "text-sand-300" : undefined}>{eyebrow}</Eyebrow> : null}
        <h2 className={dark ? "type-h2 mt-2 text-white" : "type-h2 mt-2"}>{title}</h2>
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className={
            dark
              ? "group inline-flex items-center gap-1.5 text-sm font-semibold text-sand-300 hover:text-sand-200"
              : "group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
          }
        >
          {linkLabel}
          <ArrowRight className="btn-arrow" aria-hidden="true" />
        </Link>
      ) : null}
    </Reveal>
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
    "@id": "https://www.stonesdekho.com/#website",
    name: "StonesDekho",
    url: "https://www.stonesdekho.com",
    description: BRAND_COPY.description,
    publisher: { "@id": "https://www.stonesdekho.com/#organization" },
    potentialAction: {
      "@type": "SearchAction",
      target: "https://www.stonesdekho.com/products?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.stonesdekho.com/#organization",
    name: BRAND_COPY.name,
    slogan: BRAND_COPY.tagline,
    description: BRAND_COPY.longDescription,
    url: "https://www.stonesdekho.com",
    logo: "https://www.stonesdekho.com/brand/stonesdekho-logo-512.png",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "trade@stonesdekho.com",
      areaServed: "IN",
      availableLanguage: ["English", "Hindi"],
    },
  };

  const featuredStones = MAIN_STONE_CATEGORIES.slice(0, 6);
  const moreStones = MAIN_STONE_CATEGORIES.slice(6);

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />

      {/* ───────── Hero ───────── */}
      <section className="relative isolate overflow-hidden bg-brand-800 text-white">
        <VeinLines className="-z-10 text-white/[0.07]" />
        <div
          className="absolute -left-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-brand-500/30 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-wide grid items-center gap-12 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pb-24 lg:pt-20">
          <div>
            <div className="rise">
              <Eyebrow className="text-sand-300">{BRAND_COPY.tagline}</Eyebrow>
            </div>
            <div className="rise" style={{ animationDelay: "50ms" }}>
              <h1 className="type-display mt-4 text-white">
                Natural stone, straight from <span className="text-sand-300">India&apos;s quarries</span>
              </h1>
            </div>
            <div className="rise" style={{ animationDelay: "120ms" }}>
              <p className="mt-5 max-w-lg text-base text-brand-100 sm:text-lg">
                Search marble, granite and sandstone, or post one requirement and get supplier quotes.
              </p>
            </div>

            <div className="rise mt-8 hidden max-w-2xl lg:block" style={{ animationDelay: "180ms" }}>
              <Suspense fallback={<div className="h-16 rounded-2xl bg-white" />}>
                <HeaderSearch size="lg" />
              </Suspense>
            </div>

            <div className="rise mt-7 flex flex-wrap gap-3 lg:hidden" style={{ animationDelay: "180ms" }}>
              <Link href="/products" className="btn-accent btn-lg group">
                Browse stone
                <ArrowRight className="btn-arrow" aria-hidden="true" />
              </Link>
              <Link href="/request-quote" className="btn-on-dark btn-lg">
                Post requirement
              </Link>
            </div>

            <div className="rise mt-6 flex flex-wrap items-center gap-2" style={{ animationDelay: "240ms" }}>
              {POPULAR_SEARCHES.map((term) => (
                <Link
                  key={term}
                  href={`/products?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-brand-50 backdrop-blur transition-colors hover:border-sand-300 hover:bg-white/10 hover:text-white"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>

          {/* Arch image collage */}
          <div className="slide-in relative mx-auto hidden w-full max-w-[520px] sm:block" style={{ animationDelay: "100ms" }}>
            <DotGrid className="-right-6 -top-6 text-white/20" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-4xl border border-white/15 shadow-2xl">
              <Image
                src="/images/hero/stone-quarry-hero.jpg"
                alt="Marble quarry in Rajasthan with cut blocks"
                fill
                priority
                sizes="(min-width: 1024px) 520px, 80vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/50 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-8 -left-8 w-44 animate-float-y overflow-hidden rounded-3xl border-4 border-brand-800 shadow-2xl lg:w-52">
              <div className="relative aspect-square">
                <Image
                  src="/images/backgrounds/stone-showroom-cta.jpg"
                  alt="Polished granite slab on display"
                  fill
                  sizes="208px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute -right-4 bottom-14 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-stone-900 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold leading-tight">
                One requirement
                <span className="block text-xs font-medium text-stone-500">many supplier quotes</span>
              </span>
            </div>
          </div>
        </div>
        <CurveEdge className="absolute inset-x-0 -bottom-px text-white" />
      </section>

      {/* ───────── Browse by stone ───────── */}
      <section className="py-16 sm:py-20">
        <div className="container-wide">
          <SectionHeading eyebrow="Browse by stone" title="Every major Indian stone" href="/categories" linkLabel="All categories" />
          <Stagger className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 scrollbar-hide sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {featuredStones.map((cat) => (
              <StaggerItem key={cat.slug} className="w-[44%] shrink-0 snap-start sm:w-auto">
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-3xl bg-stone-200"
                >
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 45vw"
                      className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-110"
                    />
                  ) : (
                    <StonePlaceholder />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/10 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
                    <span className="text-lg font-bold text-white">{cat.name}</span>
                    <span className="flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-brand-800 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-6 flex flex-wrap gap-2">
            {moreStones.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="rounded-full border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-brand-600 hover:bg-brand-50 hover:text-brand-800"
              >
                {cat.name}
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ───────── Latest listings ───────── */}
      <section className="relative bg-stone-50 py-16 sm:py-20">
        <div className="container-wide">
          <SectionHeading eyebrow="Fresh on StonesDekho" title="Latest listings" href="/products" linkLabel="See all products" />
          {products.length > 0 ? (
            <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {products.map((p) => (
                <StaggerItem key={p.id} className="h-full">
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
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <Reveal className="surface-card px-6 py-12 text-center">
              <p className="type-h3">New listings are on the way</p>
              <p className="mx-auto mt-1 max-w-sm text-stone-600">Tell us what you need and we will find suppliers.</p>
              <Link href="/request-quote" className="btn-primary mt-6">
                Post your requirement
              </Link>
            </Reveal>
          )}
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="container-wide">
          <SectionHeading eyebrow="How it works" title="Three steps to the right stone" />
          <div className="relative">
            {/* curved connector behind the steps (desktop) */}
            <svg
              viewBox="0 0 1000 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute left-[10%] right-[10%] top-6 hidden h-24 w-[80%] text-brand-200 md:block"
              aria-hidden="true"
            >
              <path
                d="M0 40 C 160 -10, 340 -10, 500 40 S 840 90, 1000 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="6 8"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <Stagger as="ol" className="relative grid gap-10 md:grid-cols-3 md:gap-8">
              {BUYING_STEPS.map((step, idx) => (
                <StaggerItem key={step.title} className="flex flex-col items-center text-center">
                  <span className="relative flex h-20 w-20 items-center justify-center rounded-[28px] bg-brand-800 text-sand-300 shadow-lift transition-transform duration-300 hover:-translate-y-1 hover:rotate-3">
                    <step.icon className="h-8 w-8" aria-hidden="true" />
                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-sand-300 text-sm font-bold text-brand-900">
                      {idx + 1}
                    </span>
                  </span>
                  <h3 className="type-h3 mt-5">{step.title}</h3>
                  <p className="mt-1 text-stone-600">{step.body}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
          <Reveal className="mt-12 flex justify-center">
            <Link href="/request-quote" className="btn-primary btn-lg group">
              Post a requirement — it&apos;s free
              <ArrowRight className="btn-arrow" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ───────── Stone hubs (marquee) ───────── */}
      <section className="relative overflow-hidden bg-brand-900 py-16 text-white sm:py-20">
        <FacetLines className="text-white/[0.05]" />
        <CurveEdge flip className="absolute inset-x-0 -top-px text-white" />
        <div className="container-wide relative pt-6">
          <SectionHeading
            dark
            eyebrow="Stone hubs"
            title="Source from the towns where stone is cut"
            href="/suppliers"
            linkLabel="All suppliers"
          />
        </div>
        <div className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <ul className="flex shrink-0 animate-marquee gap-3 pr-3 group-hover:[animation-play-state:paused]">
            {[...STONE_HUBS_INDIA, ...STONE_HUBS_INDIA].map((hub, i) => (
              <li key={`${hub.name}-${i}`} aria-hidden={i >= STONE_HUBS_INDIA.length ? true : undefined}>
                <Link
                  href={`/products?location=${encodeURIComponent(hub.name)}`}
                  tabIndex={i >= STONE_HUBS_INDIA.length ? -1 : undefined}
                  className="flex w-60 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-sand-300/60 hover:bg-white/[0.08]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sand-300/15 text-sand-300">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{hub.name}</span>
                    <span className="block truncate text-sm text-brand-100/80">{hub.knownFor}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <CurveEdge className="absolute inset-x-0 -bottom-px text-white" />
      </section>

      {/* ───────── Suppliers (only real, published sellers) ───────── */}
      {featuredSellers.length > 0 ? (
        <section className="py-16 sm:py-20">
          <div className="container-wide">
            <SectionHeading eyebrow="Suppliers" title="Quarries and processors you can contact" href="/suppliers" linkLabel="See all suppliers" />
            <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {featuredSellers.map((s) => (
                <StaggerItem key={s.id} className="h-full">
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
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      <ProjectApplicationGrid />

      {/* ───────── Seller CTA ───────── */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <Reveal className="relative mx-auto max-w-8xl overflow-hidden rounded-4xl bg-brand-800 px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
          <FacetLines className="text-white/[0.07]" />
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sand-300/20 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <Eyebrow className="text-sand-300">For suppliers</Eyebrow>
              <h2 className="type-h2 mt-3 text-white">Sell your stone to buyers across India</h2>
              <p className="mt-3 text-brand-100">List products, get buyer requirements and send quotes from one dashboard.</p>
            </div>
            <a href={getPortalUrl("seller", "/register")} className="btn-accent btn-lg group shrink-0">
              Register as a supplier
              <ArrowRight className="btn-arrow" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
