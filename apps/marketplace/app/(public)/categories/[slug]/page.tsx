import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Breadcrumb } from "@stone/ui";
import { CategoryCard } from "@/components/ui/category-card";
import { ProductCard } from "@/components/ui/product-card";
import { getCategoryBySlug, getActiveCategories, getProducts, type CategoryItem } from "@/lib/db";
import { getCategoryImage } from "@/lib/images";
import { StonePlaceholder } from "@/components/ui/stone-placeholder";
import { STONE_GUIDES } from "@/lib/stone-guides";
import { PopularVarietyCard } from "@/components/categories/popular-variety-card";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

// Seed data uses short parent ids; map them to the root category slug.
const SEED_PARENT_SLUGS: Record<string, string[]> = {
  "cat-1": ["sandstone"],
  "cat-2": ["marble"],
  "cat-3": ["granite"],
  "cat-4": ["onyx"],
  "cat-5": ["semi-precious-stone", "semi-precious-stones"],
  "cat-6": ["travertine"],
  "cat-7": ["slate", "slate-stone"],
  "cat-8": ["limestone"],
  "cat-9": ["pebbles"],
};

function findParent(category: CategoryItem, roots: CategoryItem[]): CategoryItem | null {
  if (!category.parent_id) return null;
  return (
    roots.find(
      (c) =>
        c.id === category.parent_id ||
        (SEED_PARENT_SLUGS[category.parent_id!] ?? []).includes(c.slug),
    ) ?? null
  );
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return { title: "Category not found" };
  }

  const title = category.seo_title || `${category.name} – Prices, Varieties & Suppliers in India`;
  const description =
    category.seo_description ||
    category.description ||
    `Browse ${category.name} slabs, tiles and blocks from Indian suppliers. Compare varieties and ask suppliers for prices.`;

  return {
    title,
    description,
    alternates: { canonical: `/categories/${slug}` },
    openGraph: {
      title,
      description,
      url: `/categories/${slug}`,
      type: "website",
      images: (() => {
        const og = getCategoryImage(slug, category.image_url);
        return og ? [{ url: og, alt: category.name }] : undefined;
      })(),
    },
  };
}

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const roots = await getActiveCategories(null);
  const parent = findParent(category, roots);

  const [subCategories, siblings, { products, total }] = await Promise.all([
    getActiveCategories(category.id),
    parent
      ? Promise.all([getActiveCategories(parent.id), getActiveCategories(category.parent_id)]).then(
          ([a, b]) =>
            [...a, ...b].filter((v, i, arr) => arr.findIndex((t) => t.slug === v.slug) === i),
        )
      : Promise.resolve([] as CategoryItem[]),
    getProducts({ category: slug, pageSize: 12 }),
  ]);

  const guide =
    STONE_GUIDES[slug.toLowerCase()] ??
    (parent ? STONE_GUIDES[parent.slug.toLowerCase()] : undefined);
  const image = getCategoryImage(slug, category.image_url);
  const quoteHref = `/request-quote?material=${encodeURIComponent(category.name)}`;
  const otherSiblings = siblings.filter((s) => s.id !== category.id).slice(0, 8);

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Categories", href: "/categories" },
    ...(parent ? [{ label: parent.name, href: `/categories/${parent.slug}` }] : []),
    { label: category.name },
  ];

  const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.description || `${category.name} from Indian suppliers.`,
    url: `https://www.stonesdekho.com/categories/${slug}`,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.label,
        item: item.href
          ? `https://www.stonesdekho.com${item.href === "/" ? "" : item.href}`
          : `https://www.stonesdekho.com/categories/${slug}`,
      })),
    },
  };

  const guideName = parent ? parent.name : category.name;
  const faqJsonLd =
    guide && guide.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: guide.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageJsonLd) }}
      />
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      <div className="relative overflow-hidden bg-gradient-to-br from-sand-50 via-stone-50 to-brand-50/60">
        <div className="container-wide py-6 sm:py-8">
          <Breadcrumb items={breadcrumbItems} />
          <div className="mt-4 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
            <div className="max-w-2xl">
              <h1 className="type-h1">{category.name}</h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                {category.description ||
                  `Slabs, tiles and blocks of ${category.name} from Indian quarries, processors and traders.`}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/products?category=${encodeURIComponent(slug)}`}
                  className="btn-primary"
                >
                  See {category.name} products
                </Link>
                <Link href={quoteHref} className="btn-secondary">
                  Get quotes
                </Link>
              </div>
            </div>
            <div className="relative hidden aspect-[4/3] overflow-hidden rounded-3xl bg-stone-200 lg:block">
              {image ? (
                <Image
                  src={image}
                  alt={`${category.name} stone`}
                  fill
                  priority
                  sizes="420px"
                  className="object-cover"
                  unoptimized={!image.includes(".supabase.co")}
                />
              ) : (
                <StonePlaceholder label={category.name} markSize={96} />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-wide space-y-12 py-8 sm:py-10">
        {subCategories.length > 0 ? (
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="type-h2-sm">{category.name} varieties</h2>
              <span className="text-sm text-stone-500">{subCategories.length}</span>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {subCategories.map((sub) => (
                <li key={sub.id}>
                  <CategoryCard
                    name={sub.name}
                    slug={sub.slug}
                    href={`/categories/${slug}/${sub.slug}`}
                    description={sub.description}
                    imageUrl={sub.image_url}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {guide && !parent ? (
          <section>
            <h2 className="type-h2-sm">Popular {category.name.toLowerCase()}</h2>
            <div className="mt-5">
              <PopularVarietyCard
                variety={guide.popular}
                category={category.name}
                quoteHref={`/request-quote?material=${encodeURIComponent(guide.popular.name)}`}
                listingsHref={`/products?category=${encodeURIComponent(slug)}`}
              />
            </div>
          </section>
        ) : null}

        <section>
          <div className="flex items-baseline justify-between gap-3 border-b border-stone-200 pb-3">
            <h2 className="type-h2-sm">{category.name} products</h2>
            {total > products.length ? (
              <Link
                href={`/products?category=${encodeURIComponent(slug)}`}
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                See all {total.toLocaleString("en-IN")}
              </Link>
            ) : (
              <span className="text-sm text-stone-500">
                {total} {total === 1 ? "listing" : "listings"}
              </span>
            )}
          </div>

          {products.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50 px-6 py-10 text-center">
              <p className="font-semibold text-stone-900">No {category.name} listings yet</p>
              <p className="mt-1 text-sm text-stone-600">
                Post your requirement and we will share it with suppliers who deal in{" "}
                {category.name}.
              </p>
              <Link
                href={quoteHref}
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Post a requirement
              </Link>
            </div>
          ) : (
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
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
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        {guide ? (
          <section className="rounded-lg border border-stone-200 p-5 sm:p-6">
            <h2 className="type-h2-sm">About {guideName}</h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-stone-700">{guide.overview}</p>
            <p className="mt-2 text-sm text-stone-500">
              General trade information. Check the actual specification with the supplier before
              ordering.
            </p>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-semibold text-stone-900">Where it comes from</dt>
                <dd className="mt-1 text-sm text-stone-700">{guide.origin}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-stone-900">Common uses</dt>
                <dd className="mt-1 text-sm text-stone-700">{guide.uses.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-stone-900">Common finishes</dt>
                <dd className="mt-1 text-sm text-stone-700">{guide.finishes.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-stone-900">Common thicknesses</dt>
                <dd className="mt-1 text-sm text-stone-700">{guide.thicknesses.join(", ")}</dd>
              </div>
            </dl>
          </section>
        ) : null}

        {guide && guide.faqs.length > 0 ? (
          <section>
            <h2 className="type-h2-sm">{guideName}: common questions</h2>
            <div className="mt-4 divide-y divide-stone-200 rounded-2xl border border-stone-200">
              {guide.faqs.map((f) => (
                <details key={f.q} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-stone-900 [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span
                      className="text-xl leading-none text-brand-600 transition-transform group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-stone-700">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        ) : null}

        {parent && otherSiblings.length > 0 ? (
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="type-h2-sm">Other {parent.name} varieties</h2>
              <Link
                href={`/categories/${parent.slug}`}
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                All {parent.name}
              </Link>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {otherSiblings.map((sub) => (
                <li key={sub.id}>
                  <CategoryCard
                    name={sub.name}
                    slug={sub.slug}
                    href={`/categories/${parent.slug}/${sub.slug}`}
                    description={sub.description}
                    imageUrl={sub.image_url}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="flex flex-col gap-4 rounded-lg bg-brand-800 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-lg font-semibold">Need {category.name} in a custom size?</h2>
            <p className="mt-1 text-sm text-brand-100">
              Share the size, thickness, finish and quantity. Suppliers will send you their price.
            </p>
          </div>
          <Link
            href={quoteHref}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-white px-5 text-sm font-semibold text-brand-800 hover:bg-sand-50"
          >
            Get quotes
          </Link>
        </section>
      </div>
    </div>
  );
}
