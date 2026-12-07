import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Breadcrumb } from "@stone/ui";
import { CategoryCard } from "@/components/ui/category-card";
import { ProductCard } from "@/components/ui/product-card";
import { getCategoryBySlug, getActiveCategories, getProducts, type CategoryItem } from "@/lib/db";
import { getCategoryFallbackImage } from "@/lib/images";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

/** General trade information per stone. Typical values only, not a spec for any listing. */
interface StoneGuide {
  origin: string;
  finishes: string[];
  thicknesses: string[];
  uses: string[];
}

const STONE_GUIDES: Record<string, StoneGuide> = {
  marble: {
    origin: "Makrana, Rajsamand, Udaipur, Kishangarh (Rajasthan); Ambaji (Gujarat)",
    finishes: ["Polished", "Honed", "Leather", "Brushed"],
    thicknesses: ["16 mm", "18 mm", "20 mm", "30 mm"],
    uses: ["Indoor flooring", "Wall cladding", "Bathrooms and vanities", "Temples and monuments"],
  },
  granite: {
    origin: "Chimakurthy and Ongole (Andhra Pradesh), Khammam (Telangana), Jalore (Rajasthan), Karnataka",
    finishes: ["Polished", "Flamed", "Leather", "Lappato", "Shot blasted"],
    thicknesses: ["18 mm", "20 mm", "30 mm"],
    uses: ["Kitchen counters", "High-traffic flooring", "Steps and risers", "Exterior cladding"],
  },
  sandstone: {
    origin: "Dholpur, Jodhpur, Bundi, Bijolia, Karauli (Rajasthan); Gwalior (Madhya Pradesh)",
    finishes: ["Natural", "Honed", "Sandblasted", "Tumbled", "Bush hammered"],
    thicknesses: ["18 mm", "20 mm", "25 mm", "30 mm", "50 mm"],
    uses: ["Exterior cladding", "Paving", "Jaali and carving", "Pool coping"],
  },
  limestone: {
    origin: "Kota and Jaisalmer (Rajasthan), Tandur (Telangana), Cuddapah (Andhra Pradesh)",
    finishes: ["Polished", "Honed", "Natural", "Tumbled"],
    thicknesses: ["20 mm", "22 mm", "25 mm", "30 mm"],
    uses: ["Commercial flooring", "Corridors", "Pathways", "Courtyards"],
  },
  slate: {
    origin: "Himachal Pradesh, Kund and Rewari (Haryana), Rajasthan, Andhra Pradesh",
    finishes: ["Natural split", "Honed", "Brushed"],
    thicknesses: ["10 mm", "12 mm", "15 mm", "20 mm"],
    uses: ["Roofing", "Accent walls", "Pool decks", "Rustic flooring"],
  },
  quartzite: {
    origin: "Himachal Pradesh, Rajasthan, Andhra Pradesh",
    finishes: ["Natural", "Honed", "Polished", "Flamed"],
    thicknesses: ["15 mm", "20 mm", "30 mm"],
    uses: ["Exterior paving", "Driveways", "Wall cladding", "Fireplace surrounds"],
  },
  onyx: {
    origin: "Mostly imported; some Indian varieties",
    finishes: ["Polished", "Backlit panels"],
    thicknesses: ["16 mm", "18 mm", "20 mm"],
    uses: ["Backlit bar counters", "Feature walls", "Reception desks", "Vanity tops"],
  },
  travertine: {
    origin: "Mostly imported (beige, walnut, silver)",
    finishes: ["Filled and polished", "Unfilled and honed", "Brushed", "Tumbled"],
    thicknesses: ["18 mm", "20 mm", "30 mm"],
    uses: ["Pool and spa decks", "Wall cladding", "Flooring"],
  },
  "natural-stone-slabs": {
    origin: "Makrana, Kishangarh, Ongole, Jalore, Dholpur",
    finishes: ["Polished", "Honed", "Flamed", "Leather"],
    thicknesses: ["16 mm", "18 mm", "20 mm", "30 mm"],
    uses: ["Large-format flooring", "Book-matched walls", "Counters"],
  },
  "stone-tiles": {
    origin: "Kota, Tandur, Makrana, Kund, Ongole",
    finishes: ["Polished", "Honed", "Natural", "Flamed"],
    thicknesses: ["10 mm", "12 mm", "15 mm", "20 mm"],
    uses: ["Flooring", "Bathroom walls", "Walkways", "Pool decks"],
  },
  "stone-blocks": {
    origin: "Quarries in Andhra Pradesh, Rajasthan and Karnataka",
    finishes: ["Wire-saw dressed", "Rough dressed"],
    thicknesses: ["Block sizes vary by quarry"],
    uses: ["Gangsaw slab cutting", "Sculpture", "Monuments"],
  },
};
STONE_GUIDES["semi-precious-stone"] = {
  origin: "Workshops in Rajasthan and Gujarat",
  finishes: ["Polished", "Backlit panels"],
  thicknesses: ["18 mm", "20 mm"],
  uses: ["Feature walls", "Bar counters", "Furniture tops", "Inlay work"],
};
STONE_GUIDES["semi-precious-stones"] = STONE_GUIDES["semi-precious-stone"];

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
      (c) => c.id === category.parent_id || (SEED_PARENT_SLUGS[category.parent_id!] ?? []).includes(c.slug),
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
      images: [{ url: category.image_url || getCategoryFallbackImage(slug), alt: category.name }],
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
      ? Promise.all([getActiveCategories(parent.id), getActiveCategories(category.parent_id)]).then(([a, b]) =>
          [...a, ...b].filter((v, i, arr) => arr.findIndex((t) => t.slug === v.slug) === i),
        )
      : Promise.resolve([] as CategoryItem[]),
    getProducts({ category: slug, pageSize: 12 }),
  ]);

  const guide = STONE_GUIDES[slug.toLowerCase()] ?? (parent ? STONE_GUIDES[parent.slug.toLowerCase()] : undefined);
  const image = category.image_url || getCategoryFallbackImage(slug);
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
    url: `https://stonesdekho.com/categories/${slug}`,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.label,
        item: item.href ? `https://stonesdekho.com${item.href === "/" ? "" : item.href}` : `https://stonesdekho.com/categories/${slug}`,
      })),
    },
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageJsonLd) }} />

      <div className="border-b border-stone-200 bg-stone-50">
        <div className="container-wide py-6 sm:py-8">
          <Breadcrumb items={breadcrumbItems} />
          <div className="mt-4 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-bold text-stone-900 sm:text-4xl">{category.name}</h1>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
                {category.description ||
                  `Slabs, tiles and blocks of ${category.name} from Indian quarries, processors and traders.`}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/products?category=${encodeURIComponent(slug)}`}
                  className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  See {category.name} products
                </Link>
                <Link
                  href={quoteHref}
                  className="inline-flex h-11 items-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
                >
                  Get quotes
                </Link>
              </div>
            </div>
            <div className="relative hidden aspect-[4/3] overflow-hidden rounded-lg bg-stone-200 lg:block">
              <Image
                src={image}
                alt={`${category.name} stone`}
                fill
                priority
                sizes="420px"
                className="object-cover"
                unoptimized={!image.includes(".supabase.co")}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container-wide space-y-12 py-8 sm:py-10">
        {subCategories.length > 0 ? (
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-semibold text-stone-900">{category.name} varieties</h2>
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

        <section>
          <div className="flex items-baseline justify-between gap-3 border-b border-stone-200 pb-3">
            <h2 className="text-xl font-semibold text-stone-900">{category.name} products</h2>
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
            <div className="mt-5 rounded-lg border border-stone-200 bg-stone-50 px-6 py-10 text-center">
              <p className="font-semibold text-stone-900">No {category.name} listings yet</p>
              <p className="mt-1 text-sm text-stone-600">
                Post your requirement and we will share it with suppliers who deal in {category.name}.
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
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        {guide ? (
          <section className="rounded-lg border border-stone-200 p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-stone-900">About {parent ? parent.name : category.name}</h2>
            <p className="mt-1 text-sm text-stone-500">
              General trade information. Check the actual specification with the supplier before ordering.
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

        {parent && otherSiblings.length > 0 ? (
          <section>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl font-semibold text-stone-900">Other {parent.name} varieties</h2>
              <Link href={`/categories/${parent.slug}`} className="text-sm font-semibold text-brand-700 hover:underline">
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
