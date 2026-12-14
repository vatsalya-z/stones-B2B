import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Breadcrumb, EmptyState } from "@stone/ui";
import { CategoryCard } from "@/components/ui/category-card";
import { ProductCard } from "@/components/ui/product-card";
import {
  getActiveCategories,
  getCategoryBySlug,
  getEnabledFormsForCategory,
  getProducts,
} from "@/lib/db";
import { getCurrentUserFavouriteIds } from "@/features/buyer/queries";
import { getCategoryImage } from "@/lib/images";

interface VarietyPageProps {
  params: Promise<{ slug: string; variety: string }>;
}

export async function generateMetadata({ params }: VarietyPageProps): Promise<Metadata> {
  const { slug, variety } = await params;
  const [parent, child] = await Promise.all([getCategoryBySlug(slug), getCategoryBySlug(variety)]);

  if (!parent || !child) {
    return { title: "Variety not found" };
  }

  const title =
    child.seo_title || `${child.name} ${parent.name} — Slabs, Tiles & Blocks | StonesDekho`;
  const description =
    child.seo_description ||
    child.description ||
    `${child.name} (${parent.name}) slabs, tiles and blocks from Indian suppliers. Compare listings and ask suppliers for prices.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/categories/${slug}/${variety}`,
    },
    openGraph: {
      title,
      description,
      url: `/categories/${slug}/${variety}`,
      type: "website",
      images: (() => {
        const og = getCategoryImage(variety, child.image_url);
        return og ? [{ url: og, alt: `${child.name} ${parent.name}` }] : undefined;
      })(),
    },
  };
}

export default async function VarietyDetailPage({ params }: VarietyPageProps) {
  const { slug, variety } = await params;
  const [parent, child] = await Promise.all([getCategoryBySlug(slug), getCategoryBySlug(variety)]);

  if (!parent || !child) {
    notFound();
  }

  const [enabledForms, sisterVarieties, { products, total }, favouriteIds] = await Promise.all([
    getEnabledFormsForCategory(child.id, child.slug),
    getActiveCategories(parent.id),
    getProducts({ category: child.slug, pageSize: 18 }),
    getCurrentUserFavouriteIds(),
  ]);

  const heroImage = getCategoryImage(variety, child.image_url);

  return (
    <div className="section-pad bg-stone-50 min-h-screen">
      <div className="container-wide space-y-10">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Categories", href: "/categories" },
            { label: parent.name, href: `/categories/${parent.slug}` },
            { label: child.name },
          ]}
        />

        {/* Variety Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="p-6 sm:p-10 lg:col-span-7 flex flex-col justify-center space-y-4">
              <p className="text-sm font-medium text-brand-700">{parent.name}</p>

              <h1 className="type-h1">{child.name}</h1>

              <p className="text-base text-stone-600 leading-relaxed max-w-2xl">
                {child.description ||
                  `${child.name} (${parent.name}) slabs, tiles and blocks from Indian suppliers.`}
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href={`/request-quote?material=${encodeURIComponent(child.name)}`}
                  className="btn-primary"
                >
                  Get quotes
                </Link>
                <Link
                  href={`/suppliers?q=${encodeURIComponent(parent.name)}`}
                  className="btn-secondary"
                >
                  Find suppliers
                </Link>
              </div>
            </div>

            <div className="relative aspect-[16/10] bg-stone-100 lg:col-span-5 lg:aspect-auto lg:min-h-[300px]">
              {heroImage && (
                <Image
                  src={heroImage}
                  alt={`${child.name} ${parent.name} natural stone`}
                  sizes="(max-width: 1024px) 100vw, 520px"
                  fill
                  className="object-cover"
                  priority
                  unoptimized={!heroImage.includes(".supabase.co")}
                />
              )}
            </div>
          </div>
        </div>

        {/* Product Forms Selector */}
        <section className="space-y-4">
          <div>
            <h2 className="type-h2-sm mt-0.5">{child.name} by product type</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {enabledForms.map((form) => (
              <Link
                key={form.slug}
                href={`/categories/${parent.slug}/${child.slug}/${form.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 transition-colors hover:border-brand-400"
              >
                <div>
                  <h3 className="text-base font-semibold text-stone-900 group-hover:text-brand-700">
                    {form.name}
                  </h3>
                  <p className="mt-1 text-sm text-stone-600">{form.description}</p>
                </div>
                <span className="mt-4 text-sm font-semibold text-brand-700">
                  See {form.name.toLowerCase()} →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Variety Products Grid */}
        <section className="space-y-5">
          <div>
            <h2 className="type-h2-sm">
              {child.name} products ({total})
            </h2>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-8">
              <EmptyState
                title={`No ${child.name} listings yet`}
                description={`Post your requirement and we will share it with suppliers who deal in ${parent.name}.`}
                action={
                  <Link
                    href={`/request-quote?material=${encodeURIComponent(child.name)}`}
                    className="btn-primary"
                  >
                    Post a requirement
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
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
              ))}
            </div>
          )}
        </section>

        {/* Related Sister Varieties */}
        {sisterVarieties.length > 1 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="type-h2-sm">More {parent.name} varieties</h2>
              <Link
                href={`/categories/${parent.slug}`}
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                All {parent.name}
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {sisterVarieties
                .filter((s) => s.slug !== child.slug)
                .slice(0, 8)
                .map((sub) => (
                  <CategoryCard
                    key={sub.id}
                    name={sub.name}
                    slug={sub.slug}
                    href={`/categories/${parent.slug}/${sub.slug}`}
                    description={sub.description}
                    imageUrl={sub.image_url}
                  />
                ))}
            </div>
          </section>
        )}
      </div>

      {/* BreadcrumbList JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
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
                name: "Categories",
                item: "https://www.stonesdekho.com/categories",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: parent.name,
                item: `https://www.stonesdekho.com/categories/${parent.slug}`,
              },
              {
                "@type": "ListItem",
                position: 4,
                name: child.name,
                item: `https://www.stonesdekho.com/categories/${parent.slug}/${child.slug}`,
              },
            ],
          }),
        }}
      />
    </div>
  );
}
