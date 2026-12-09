import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { CategoryCard } from "@/components/ui/category-card";
import { getActiveCategories } from "@/lib/db";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";

export const metadata: Metadata = {
  title: "Natural Stone Categories – Marble, Granite, Sandstone, Limestone & More",
  description:
    "Browse natural stone by type: marble, granite, sandstone, limestone, slate, quartzite, onyx, slabs, tiles, blocks and custom stone work from Indian suppliers.",
  alternates: {
    canonical: "/categories",
  },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "Natural Stone Categories | StonesDekho",
    description: "Marble, granite, sandstone, limestone, slate and more from Indian suppliers.",
    url: "/categories",
    type: "website",
  },
};

interface CategoriesPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function CategoriesPage({ searchParams }: CategoriesPageProps) {
  const sp = await searchParams;
  const q = sp?.q?.trim().toLowerCase() ?? "";
  const roots = await getActiveCategories(null);

  const withChildren = await Promise.all(
    roots.map(async (category) => ({ category, children: await getActiveCategories(category.id) })),
  );

  const visible = q
    ? withChildren.filter(
        ({ category, children }) =>
          category.name.toLowerCase().includes(q) ||
          (category.description ?? "").toLowerCase().includes(q) ||
          children.some((c) => c.name.toLowerCase().includes(q)),
      )
    : withChildren;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.stonesdekho.com" },
      { "@type": "ListItem", position: 2, name: "Categories", item: "https://www.stonesdekho.com/categories" },
    ],
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <PageHero
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Categories" }]}
        eyebrow="Browse"
        title="All stone categories"
        description="Pick a stone to see its varieties and listings."
        actions={
          <form action="/categories" className="flex w-full gap-2 sm:w-96">
            <label className="flex-1">
              <span className="sr-only">Search categories</span>
              <input
                type="search"
                name="q"
                defaultValue={sp?.q ?? ""}
                placeholder="e.g. Kota, Makrana, slate"
                className="input-base"
              />
            </label>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>
        }
      />

      <div className="container-wide py-8">
        {visible.length === 0 ? (
          <div className="surface-card mx-auto max-w-lg px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-stone-900">No category matches “{sp?.q}”</h2>
            <p className="mt-2 text-sm text-stone-600">Try searching products instead, or see all categories.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/categories"
                className="btn-secondary"
              >
                All categories
              </Link>
              <Link
                href={`/products?q=${encodeURIComponent(sp?.q ?? "")}`}
                className="btn-primary"
              >
                Search products
              </Link>
            </div>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map(({ category, children }) => (
              <li key={category.id} className="flex flex-col gap-2">
                <CategoryCard
                  name={category.name}
                  slug={category.slug}
                  description={category.description}
                  imageUrl={category.image_url}
                  productCount={category.productCount}
                />
                {children.length > 0 ? (
                  <p className="hidden px-1 text-sm text-stone-600 sm:block">
                    {children.slice(0, 4).map((child, i) => (
                      <span key={child.id}>
                        {i > 0 ? ", " : ""}
                        <Link
                          href={`/categories/${category.slug}/${child.slug}`}
                          className="hover:text-brand-700 hover:underline"
                        >
                          {child.name}
                        </Link>
                      </span>
                    ))}
                    {children.length > 4 ? (
                      <Link href={`/categories/${category.slug}`} className="text-brand-700 hover:underline">
                        {" "}
                        +{children.length - 4} more
                      </Link>
                    ) : null}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
