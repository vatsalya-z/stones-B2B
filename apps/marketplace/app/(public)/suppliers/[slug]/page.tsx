import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb, VerifiedBadge } from "@stone/ui";
import { ProductCard } from "@/components/ui/product-card";
import { ContactSupplierModal } from "@/features/enquiry/contact-supplier-modal";
import { decodeSellerDescription } from "@/features/seller/seller-meta";
import { getCurrentUserFavouriteIds } from "@/features/buyer/queries";
import { getCurrentUser } from "@/lib/auth";
import { getSellerBySlug, getProductsBySellerId } from "@/lib/db";
import { getSupplierFallbackCover, getSupplierFallbackLogo } from "@/lib/images";

interface SupplierStorefrontProps {
  params: Promise<{ slug: string }>;
}

function isSyntheticTestSeller(seller: { slug: string; businessName: string }): boolean {
  return seller.slug.endsWith("-test") || seller.slug.startsWith("test-") || seller.businessName.includes("[TEST]");
}

function formatBusinessType(value: string): string {
  const text = value.replace(/_/g, " ").trim();
  if (text === "mine owner") return "Quarry owner";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export async function generateMetadata({ params }: SupplierStorefrontProps): Promise<Metadata> {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);

  if (!seller) {
    return { title: "Supplier not found" };
  }

  if (isSyntheticTestSeller(seller)) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { title: "Supplier not found", robots: { index: false, follow: false } };
    }
    return {
      title: `[QA TEST] ${seller.businessName}`,
      robots: { index: false, follow: false, nocache: true },
    };
  }

  const place = [seller.city, seller.state].filter(Boolean).join(", ");
  const title = place ? `${seller.businessName}, ${place} – Natural Stone Supplier` : `${seller.businessName} – Natural Stone Supplier`;
  const description = decodeSellerDescription(seller.description).cleanDescription || seller.description ||
    `Products and company profile of ${seller.businessName}. Contact the supplier directly on StonesDekho.`;

  return {
    title,
    description: description.slice(0, 160),
    alternates: { canonical: `/suppliers/${slug}` },
    openGraph: {
      title,
      description: description.slice(0, 200),
      url: `/suppliers/${slug}`,
      type: "website",
      images: seller.coverImageUrl ? [{ url: seller.coverImageUrl }] : [],
    },
  };
}

export default async function SupplierStorefrontPage({ params }: SupplierStorefrontProps) {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);

  if (!seller) {
    notFound();
  }

  const [products, favouriteIds, currentUser] = await Promise.all([
    getProductsBySellerId(seller.id, 24),
    getCurrentUserFavouriteIds(),
    getCurrentUser(),
  ]);

  const isTest = isSyntheticTestSeller(seller);
  const location = [seller.city, seller.state, seller.country].filter(Boolean).join(", ");
  const coverImage = seller.coverImageUrl || getSupplierFallbackCover(seller.slug, seller.businessType);
  const logoImage = seller.logoUrl || getSupplierFallbackLogo(seller.slug);
  const decoded = decodeSellerDescription(seller.description);
  const cleanDescription = decoded.cleanDescription || seller.description;

  const materialsSupplied = Array.from(
    new Set(products.map((p) => p.materialType).filter((m): m is string => Boolean(m))),
  ).sort();

  // Only what the supplier declared in their profile.
  const capabilities: string[] = [];
  if (decoded.hasQuarry || seller.businessType === "mine_owner") capabilities.push("Own quarry");
  if (decoded.hasManufacturing || seller.businessType === "manufacturer") capabilities.push("Own processing unit");
  if (decoded.hasExport || seller.businessType === "exporter") capabilities.push("Exports");

  const facts: { label: string; value: string }[] = [
    { label: "Business type", value: formatBusinessType(seller.businessType) },
    ...(location ? [{ label: "Location", value: location }] : []),
    ...(seller.yearsInBusiness ? [{ label: "In business", value: `${seller.yearsInBusiness}+ years` }] : []),
    { label: "Products listed", value: String(products.length) },
    ...(materialsSupplied.length > 0 ? [{ label: "Stones", value: materialsSupplied.join(", ") }] : []),
  ];

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: seller.businessName,
    url: `https://www.stonesdekho.com/suppliers/${seller.slug}`,
    ...(cleanDescription ? { description: cleanDescription } : {}),
    ...(seller.logoUrl ? { logo: seller.logoUrl } : {}),
    ...(seller.city
      ? {
          address: {
            "@type": "PostalAddress",
            addressLocality: seller.city,
            addressRegion: seller.state || undefined,
            addressCountry: seller.country || "IN",
          },
        }
      : {}),
  };

  return (
    <div className="bg-white">
      {!isTest ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      ) : null}

      <div className="relative overflow-hidden bg-gradient-to-br from-sand-50 via-stone-50 to-brand-50/60">
        <div className="container-wide pt-5">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Suppliers", href: "/suppliers" },
              { label: seller.businessName },
            ]}
          />
        </div>

        <div className="container-wide pb-6 pt-4 sm:pb-8">
          {isTest ? (
            <div className="mb-4 rounded-lg border border-warn-300 bg-warn-50 p-4 text-sm text-warn-900" role="alert">
              <strong>QA test record.</strong> This supplier is test data used to check the platform. It is not a real
              business.
            </div>
          ) : null}

          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
            <div className="relative h-36 bg-stone-200 sm:h-56">
              {coverImage ? (
                <Image
                  src={coverImage}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover"
                  unoptimized={!coverImage.includes(".supabase.co")}
                />
              ) : null}
            </div>

            <div className="flex flex-col gap-5 p-4 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="relative -mt-12 h-20 w-20 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-stone-100 shadow-card sm:-mt-16 sm:h-24 sm:w-24">
                  {logoImage ? (
                    <Image
                      src={logoImage}
                      alt={`${seller.businessName} logo`}
                      fill
                      sizes="96px"
                      className="object-cover"
                      unoptimized={!logoImage.includes(".supabase.co")}
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xl font-bold text-stone-600">
                      {seller.businessName.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="type-h1-sm">{seller.businessName}</h1>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-stone-600">
                    <span>{formatBusinessType(seller.businessType)}</span>
                    {location ? (
                      <>
                        <span aria-hidden="true" className="text-stone-300">•</span>
                        <span>{location}</span>
                      </>
                    ) : null}
                    {seller.verifiedAt ? <VerifiedBadge label="Verified supplier" /> : null}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:flex sm:shrink-0">
                <ContactSupplierModal
                  sellerId={seller.id}
                  sellerSlug={seller.slug}
                  sellerName={seller.businessName}
                  materialsSupplied={materialsSupplied}
                  initialUserName={currentUser?.email ? currentUser.email.split("@")[0] : null}
                  initialUserEmail={currentUser?.email ?? null}
                />
                <Link
                  href={`/request-quote?supplier=${encodeURIComponent(seller.slug)}`}
                  className="btn-primary"
                >
                  Get a quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-wide grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          {cleanDescription ? (
            <section>
              <h2 className="type-h2-sm">About {seller.businessName}</h2>
              <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-stone-700 sm:text-base">
                {cleanDescription}
              </p>
            </section>
          ) : null}

          <section id="catalogue">
            <div className="flex items-baseline justify-between gap-3 border-b border-stone-200 pb-3">
              <h2 className="type-h2-sm">Products</h2>
              <span className="text-sm text-stone-500">
                {products.length} {products.length === 1 ? "listing" : "listings"}
              </span>
            </div>

            {products.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50 px-6 py-10 text-center">
                <p className="font-semibold text-stone-900">No products listed yet</p>
                <p className="mt-1 text-sm text-stone-600">
                  You can still contact {seller.businessName} with your requirement.
                </p>
              </div>
            ) : (
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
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
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-lg border border-stone-200 p-5">
            <h2 className="type-h3">Company details</h2>
            <dl className="mt-3 divide-y divide-stone-100 text-sm">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-stone-500">{f.label}</dt>
                  <dd className="text-right font-medium text-stone-900">{f.value}</dd>
                </div>
              ))}
            </dl>
            {capabilities.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {capabilities.map((cap) => (
                  <li key={cap} className="rounded-md bg-stone-100 px-2.5 py-1 text-sm text-stone-800">
                    {cap}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 text-sm text-stone-600">
            {seller.verifiedAt
              ? "StonesDekho has checked this supplier's business documents. Always confirm quality, price and delivery terms before you pay."
              : "This supplier has not been verified yet. Confirm quality, price and delivery terms before you pay."}
          </div>
        </aside>
      </div>
    </div>
  );
}
