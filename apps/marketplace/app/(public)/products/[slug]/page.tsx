import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Breadcrumb, VerifiedBadge } from "@stone/ui";
import { ProductGallery } from "@/components/ui/product-gallery";
import { ProductCard } from "@/components/ui/product-card";
import { FavouriteButton } from "@/components/buyer/favourite-button";
import { StartConversationButton } from "@/components/messaging/start-conversation-button";
import { ProductEnquirySheet, ProductMobileBar } from "@/features/rfq/product-enquiry-sheet";
import { ProductViewTracker } from "@/components/analytics/product-view-tracker";
import { getCurrentUserFavouriteIds } from "@/features/buyer/queries";
import { getCurrentUser } from "@/lib/auth";
import { getProductBySlug, getRelatedProducts } from "@/lib/db";
import { getProductFallbackImage, getProductGalleryImages, safeStoneImage } from "@/lib/images";
import { StonePlaceholder } from "@/components/ui/stone-placeholder";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

function isSyntheticTestProduct(product: {
  slug: string;
  name: string;
  sku?: string | null;
  seller?: { slug: string; business_name: string };
}): boolean {
  return (
    product.slug.startsWith("test-") ||
    product.name.startsWith("[TEST]") ||
    Boolean(product.sku?.startsWith("TEST-")) ||
    Boolean(product.seller?.slug?.endsWith("-test")) ||
    Boolean(product.seller?.business_name?.includes("[TEST]"))
  );
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found", robots: { index: false, follow: false } };
  }

  const isTest = isSyntheticTestProduct(product);
  if (isTest) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return {
        title: "Product Not Found",
        robots: { index: false, follow: false },
      };
    }
    return {
      title: `[QA TEST] ${product.name}`,
      robots: { index: false, follow: false, nocache: true },
    };
  }

  const primaryImage =
    safeStoneImage(product.images.find((i) => i.is_primary)?.src || product.images[0]?.src) ??
    getProductFallbackImage(product.slug, product.material_type);

  const seoTitleSpec = product.specifications.find(
    (s) => s.specification_name.toLowerCase() === "seo title",
  )?.specification_value;
  const seoDescSpec = product.specifications.find(
    (s) => s.specification_name.toLowerCase() === "seo description",
  )?.specification_value;

  const metaTitle =
    seoTitleSpec || `${product.name} — ${product.material_type || "Natural Stone"} Specifications`;
  const metaDesc =
    seoDescSpec ||
    product.description ||
    `Architectural natural stone specifications for ${product.name}. Direct Indian quarry extraction, gangsaw slabs, and custom cut-to-size formats.`;

  return {
    title: metaTitle,
    description: metaDesc,
    alternates: {
      canonical: `/products/${slug}`,
    },
    openGraph: {
      title: metaTitle,
      description: metaDesc || undefined,
      url: `/products/${slug}`,
      type: "website",
      images: primaryImage ? [{ url: primaryImage }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Detect whether this product is an editorial showcase entry vs. a live verified database product
  const isShowcase =
    !product.published_at ||
    product.id.startsWith("prod-") ||
    !product.seller.id ||
    product.seller.id.startsWith("seller-");

  const isTest = isSyntheticTestProduct(product);

  const [relatedProducts, favouriteIds, currentUser] = await Promise.all([
    getRelatedProducts(product.category_id, product.id, 3, {
      materialType: product.material_type,
      finish: product.finish,
      stoneOrigin: product.stone_origin,
    }),
    getCurrentUserFavouriteIds(),
    getCurrentUser(),
  ]);

  const ownImages = product.images.filter((i) => Boolean(safeStoneImage(i.src)));
  const primaryImage = ownImages.find((i) => i.is_primary)?.src || ownImages[0]?.src;

  const uploadedGallery = [...ownImages]
    .sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order,
    )
    .map((i) => ({
      src: i.src,
      altText: i.alt_text || product.name,
      isPrimary: i.is_primary,
    }));

  const galleryImages =
    uploadedGallery.length > 0
      ? uploadedGallery
      : getProductGalleryImages(product.slug, product.material_type, primaryImage);

  const visibleSpecifications = product.specifications.filter(
    (s) => !["seo title", "seo description"].includes(s.specification_name.toLowerCase()),
  );

  const location = [product.seller.city, product.seller.state, product.seller.country]
    .filter(Boolean)
    .join(", ");

  const unitLabel = formatUnitLabel(product.unit);
  const priceText =
    product.price_type !== "on_request" && product.price != null && product.price > 0
      ? `${product.price_type === "starting" || product.price_type === "range" ? "From " : ""}${new Intl.NumberFormat(
          "en-IN",
          {
            style: "currency",
            currency: product.currency || "INR",
            maximumFractionDigits: 0,
          },
        ).format(product.price)}`
      : null;

  const specRows: Array<[string, string]> = [
    ["Stone", product.material_type],
    ["Colour", product.colour],
    ["Finish", product.finish],
    ["Thickness", product.thickness != null ? `${product.thickness} mm` : null],
    [
      "Size (L × W)",
      product.length && product.width ? `${product.length} × ${product.width} mm` : null,
    ],
    ["Origin", product.stone_origin],
    [
      "Minimum order",
      product.minimum_order_quantity != null
        ? `${product.minimum_order_quantity} ${unitLabel}`
        : null,
    ],
    ["Lead time", product.lead_time != null ? `${product.lead_time} days` : null],
    [
      "Availability",
      product.stock_status === "in_stock"
        ? "In stock"
        : product.stock_status === "made_to_order"
          ? "Made to order"
          : null,
    ],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  const quoteHref = `/request-quote?product=${encodeURIComponent(product.slug)}&supplier=${encodeURIComponent(product.seller.slug)}`;

  return (
    <div className="min-h-screen bg-white pb-24 sm:pb-0">
      <div className="container-wide py-5 sm:py-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Products", href: "/products" },
            ...(product.category
              ? [
                  {
                    label: product.category.name,
                    href: `/products?category=${product.category.slug}`,
                  },
                ]
              : []),
            { label: product.name },
          ]}
          className="hidden sm:flex"
        />

        {isTest ? (
          <div
            className="mt-4 rounded-lg border border-warn-300 bg-warn-50 px-4 py-3 text-sm text-warn-900"
            role="alert"
          >
            This is a test listing used for checking the site. Do not place orders against it.
          </div>
        ) : null}
        {isShowcase && !isTest ? (
          <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-700">
            Sample listing. Requirements sent from this page go to suppliers on StonesDekho who
            stock similar stone.
          </div>
        ) : null}

        <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
          {/* Gallery */}
          <div className="min-w-0">
            {galleryImages.length > 0 ? (
              <ProductGallery images={galleryImages} productName={product.name} />
            ) : (
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                <StonePlaceholder label="Photos on request" markSize={96} />
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="min-w-0 space-y-5">
            <div>
              {product.material_type ? (
                <p className="text-sm font-medium text-brand-700">{product.material_type}</p>
              ) : null}
              <h1 className="type-h1-sm mt-1">{product.name}</h1>
              {product.stone_origin ? (
                <p className="mt-1 text-stone-600">{product.stone_origin}</p>
              ) : null}
            </div>

            <div className="rounded-lg border border-stone-200 p-4 sm:p-5">
              {priceText ? (
                <p>
                  <span className="text-3xl font-bold text-stone-900">{priceText}</span>{" "}
                  <span className="text-stone-600">/ {unitLabel}</span>
                  {product.price_type === "negotiable" ? (
                    <span className="ml-2 text-sm text-stone-500">negotiable</span>
                  ) : null}
                </p>
              ) : (
                <p className="text-xl font-bold text-stone-900">Price on request</p>
              )}
              <p className="mt-1 text-sm text-stone-500">
                Final price depends on quantity, size and delivery city. Ask the supplier for a
                quote.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <a href="#enquiry" className="btn-primary btn-lg">
                  {isShowcase ? "Get quotes" : "Get best price"}
                </a>
                <FavouriteButton
                  productId={product.id}
                  initialFavourited={favouriteIds.has(product.id)}
                  variant="button"
                />
              </div>
              {!isShowcase ? (
                <div className="mt-2">
                  <StartConversationButton
                    sellerId={product.seller.id || product.seller_id}
                    productId={product.id}
                    subject={`Product enquiry: ${product.name}`}
                    isAuthenticated={Boolean(currentUser)}
                    label="Message supplier"
                    variant="outline"
                    fullWidth
                  />
                </div>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {specRows.slice(0, 6).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-stone-500">{label}</dt>
                  <dd className="font-medium text-stone-900">{value}</dd>
                </div>
              ))}
            </dl>

            {/* Supplier */}
            <div className="flex items-start gap-3 rounded-lg border border-stone-200 p-4">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-stone-100">
                {product.seller.logo_url ? (
                  <Image
                    src={product.seller.logo_url}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                    unoptimized={!product.seller.logo_url.includes(".supabase.co")}
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-brand-800 text-sm font-bold text-sand-300">
                    {product.seller.business_name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-stone-500">Sold by</p>
                <div className="flex flex-wrap items-center gap-2">
                  {isShowcase ? (
                    <span className="font-semibold text-stone-900">
                      {product.seller.business_name}
                    </span>
                  ) : (
                    <Link
                      href={`/suppliers/${product.seller.slug}`}
                      className="font-semibold text-stone-900 hover:text-brand-700"
                    >
                      {product.seller.business_name}
                    </Link>
                  )}
                  {!isShowcase && product.seller.verification_status === "verified" ? (
                    <VerifiedBadge />
                  ) : null}
                </div>
                <p className="mt-0.5 text-sm text-stone-600">
                  {[
                    location,
                    product.seller.years_in_business
                      ? `${product.seller.years_in_business} years in business`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {!isShowcase ? (
                  <Link
                    href={`/suppliers/${product.seller.slug}`}
                    className="mt-1 inline-block text-sm font-semibold text-brand-700 hover:underline"
                  >
                    View supplier
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Details + enquiry */}
        <div className="mt-10 grid gap-8 border-t border-stone-200 pt-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0 space-y-8">
            <section>
              <h2 className="type-h2-sm">About this stone</h2>
              {product.description ? (
                <p className="mt-3 whitespace-pre-line leading-relaxed text-stone-700">
                  {product.description}
                </p>
              ) : (
                <p className="mt-3 text-stone-500">The supplier has not added a description yet.</p>
              )}
            </section>

            <section>
              <h2 className="type-h2-sm">Specifications</h2>
              <table className="mt-3 w-full overflow-hidden rounded-3xl border border-stone-200 text-left text-sm">
                <tbody className="divide-y divide-stone-200">
                  {[
                    ...specRows,
                    ...visibleSpecifications.map(
                      (s) => [s.specification_name, s.specification_value] as [string, string],
                    ),
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <th
                        scope="row"
                        className="w-1/2 bg-stone-50 px-4 py-3 font-medium text-stone-600"
                      >
                        {label}
                      </th>
                      <td className="px-4 py-3 text-stone-900">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          <aside className="min-w-0">
            <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-5 lg:sticky lg:top-32">
              <h2 className="text-lg font-semibold text-stone-900">Ask for the best price</h2>
              <ul className="mt-3 space-y-2 text-sm text-stone-700">
                {[
                  "Free, no obligation to buy",
                  isShowcase
                    ? "Goes to suppliers who deal in this stone"
                    : `Goes straight to ${product.seller.business_name}`,
                  "Reply with price, lot photos and delivery time",
                ].map((point) => (
                  <li key={point} className="flex gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600"
                      aria-hidden="true"
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <a href="#enquiry" className="btn-primary mt-4 w-full">
                {isShowcase ? "Get quotes" : "Get best price"}
              </a>
              <p className="mt-3 text-center text-sm text-stone-500">
                Need several stones?{" "}
                <Link href={quoteHref} className="font-semibold text-brand-700 hover:underline">
                  Post a full requirement
                </Link>
              </p>
            </div>
          </aside>
        </div>

        {relatedProducts.length > 0 ? (
          <section className="mt-12 border-t border-stone-200 pt-8">
            <h2 className="type-h2-sm">Similar products</h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {relatedProducts.map((p) => (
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
          </section>
        ) : null}
      </div>

      <ProductEnquirySheet
        priceLabel={priceText ? `${priceText} / ${unitLabel}` : "Price on request"}
        imageSrc={galleryImages[0]?.src ?? null}
        productId={product.id}
        productSlug={product.slug}
        productName={product.name}
        materialType={product.material_type}
        finish={product.finish}
        thickness={product.thickness}
        length={product.length}
        width={product.width}
        unit={product.unit}
        moq={product.minimum_order_quantity}
        supplierId={product.seller.id}
        supplierSlug={product.seller.slug}
        supplierName={product.seller.business_name}
        isShowcase={isShowcase}
        currentUser={
          currentUser
            ? {
                id: currentUser.id,
                email: currentUser.email || "",
                name: currentUser.email ? currentUser.email.split("@")[0] : null,
              }
            : null
        }
      />
      <ProductMobileBar
        priceLabel={priceText ? `${priceText} / ${unitLabel}` : "Price on request"}
        isShowcase={isShowcase}
      />
      <ProductViewTracker id={product.id} name={product.name} category={product.material_type} />
      {/* JSON-LD Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Product",
                "@id": `https://www.stonesdekho.com/products/${product.slug}#product`,
                url: `https://www.stonesdekho.com/products/${product.slug}`,
                name: product.name,
                description: product.description,
                image: product.images.map((i) => i.src),
                category: product.category?.name,
                material: product.material_type || undefined,
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://www.stonesdekho.com",
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Products",
                    item: "https://www.stonesdekho.com/products",
                  },
                  ...(product.category
                    ? [
                        {
                          "@type": "ListItem",
                          position: 3,
                          name: product.category.name,
                          item: `https://www.stonesdekho.com/categories/${product.category.slug}`,
                        },
                        {
                          "@type": "ListItem",
                          position: 4,
                          name: product.name,
                          item: `https://www.stonesdekho.com/products/${product.slug}`,
                        },
                      ]
                    : [
                        {
                          "@type": "ListItem",
                          position: 3,
                          name: product.name,
                          item: `https://www.stonesdekho.com/products/${product.slug}`,
                        },
                      ]),
                ],
              },
            ],
          }),
        }}
      />
    </div>
  );
}

function formatUnitLabel(unit: string): string {
  const map: Record<string, string> = {
    sq_ft: "sq.ft.",
    sq_m: "sq.m.",
    metric_ton: "metric ton",
    ton: "ton",
    piece: "piece",
    slab: "slab",
    box: "box",
    custom: "unit",
  };
  return map[unit] || unit;
}
