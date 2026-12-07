import type { Metadata } from "next";
import { Breadcrumb } from "@stone/ui";
import { ProductsCatalogSection } from "@/components/products/products-catalog-section";
import { getCurrentUserFavouriteIds } from "@/features/buyer/queries";
import { getProducts, getActiveCategories } from "@/lib/db";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";

export const metadata: Metadata = {
  title: "Natural Stone Slabs & Tiles — Indian Quarry Wholesale Directory",
  description:
    "Explore natural stone slabs, architectural tiles, blocks, and natural stone collections sourced directly from verified Indian quarries and manufacturers.",
  alternates: {
    canonical: "/products",
  },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "Natural Stone Products & Gangsaw Slabs | StonesDekho Directory",
    description:
      "Source factory-direct Indian marble, granite, sandstone, limestone, slate, quartzite, and travertine. Standard thicknesses and export-grade packaging.",
    url: "/products",
    type: "website",
  },
};

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    location?: string;
    category?: string;
    material?: string | string[];
    colour?: string | string[];
    finish?: string | string[];
    origin?: string | string[];
    thickness?: string | string[];
    stockStatus?: string | string[];
    minPrice?: string;
    maxPrice?: string;
    verified?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const [categories, { products, total, totalPages }, favouriteIds] = await Promise.all([
    getActiveCategories(null),
    getProducts({
      q: sp.q,
      location: sp.location,
      category: sp.category,
      material: sp.material,
      colour: sp.colour,
      finish: sp.finish,
      origin: sp.origin,
      thickness: sp.thickness,
      stockStatus: sp.stockStatus,
      minPrice: sp.minPrice,
      maxPrice: sp.maxPrice,
      verified: sp.verified,
      sort: sp.sort,
      page,
      pageSize: 18,
    }),
    getCurrentUserFavouriteIds(),
  ]);

  const productListingJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Natural Stone Products & Factory Lots Directory | StonesDekho",
    description: "Search and filter Indian natural stone products, gangsaw slabs, and architectural tiles from verified quarries.",
    url: "https://stonesdekho.com/products",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: total,
      itemListElement: products.map((p, idx) => ({
        "@type": "ListItem",
        position: (page - 1) * 18 + idx + 1,
        item: {
          "@type": "Product",
          name: p.name,
          url: `https://stonesdekho.com/products/${p.slug}`,
          image: p.primaryImage || "https://stonesdekho.com/images/products/makrana-white-marble.jpg",
          material: p.materialType,
        },
      })),
    },
  };

  const categoryName = sp.category ? categories.find((c) => c.slug === sp.category)?.name : undefined;
  const heading = sp.q
    ? `Results for “${sp.q}”`
    : categoryName
      ? `${categoryName}${sp.location ? ` in ${sp.location}` : ""}`
      : sp.location
        ? `Natural stone in ${sp.location}`
        : "All stone products";

  return (
    <div className="min-h-screen bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productListingJsonLd) }} />
      <div className="border-b border-stone-200 bg-stone-50">
        <div className="container-wide py-6 sm:py-8">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Products", href: categoryName || sp.q ? "/products" : undefined },
              ...(categoryName || sp.q ? [{ label: categoryName ?? "Search" }] : []),
            ]}
          />
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">{heading}</h1>
          <p className="mt-1.5 max-w-3xl text-stone-600">
            Compare slabs, tiles and blocks from Indian suppliers. Filter by thickness, finish and origin, then ask
            suppliers for their best price.
          </p>
        </div>
      </div>
      <div className="container-wide py-6 sm:py-8">
        <ProductsCatalogSection
          categories={categories}
          products={products}
          total={total}
          totalPages={totalPages}
          page={page}
          searchParams={sp}
          favouriteIds={favouriteIds}
          baseUrl="/products"
        />
      </div>
    </div>
  );
}
