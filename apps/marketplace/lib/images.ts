/**
 * Central Image Asset Configuration for StonesDekho Marketplace
 *
 * Provides typed mappings and fallback logic for all stone imagery:
 * - Hero & backgrounds
 * - Stone categories
 * - Product cards & detail galleries
 * - Supplier covers & logos
 */

// ─── Hero & Backgrounds ───────────────────────────────────────────────────────

export const HERO_IMAGES = {
  quarry: "/images/hero/stone-quarry-hero.jpg",
  showroom: "/images/hero/luxurious-symmetrical-marble-showroom.webp",
  showroomJpg: "/images/hero/luxurious-symmetrical-marble-showroom.jpg",
  showroomPng: "/images/hero/luxurious-symmetrical-marble-showroom.png",
  showroomMobile: "/images/hero/luxurious-symmetrical-marble-gallery.webp",
  showroomMobileJpg: "/images/hero/luxurious-symmetrical-marble-gallery.jpg",
  showroomMobilePng: "/images/hero/luxurious-symmetrical-marble-gallery.png",
  symmetricalShowroom: "/images/hero/luxurious-symmetrical-marble-showroom.jpg",
  symmetricalGallery: "/images/hero/luxurious-symmetrical-marble-gallery.jpg",
  factory: "/images/hero/stone-factory-hero.jpg",
  texture: "/images/backgrounds/stone-texture.jpg",
  procurement: "/images/backgrounds/stone-showroom-cta-desktop.jpg",
  procurementMobile: "/images/backgrounds/stone-showroom-cta-mobile.jpg",
} as const;

// ─── Categories ──────────────────────────────────────────────────────────────

/**
 * Photos in /public that show a different stone from the name they were saved
 * under (checked by eye). They must never be shown as that stone — a photo has
 * to show the stone it is labelled as. Replace the file with a true photo, then
 * remove it from this list.
 */
const MISLABELLED_IMAGES = new Set([
  "/images/categories/onyx", // shows travertine
  "/images/categories/semi-precious-stones", // shows quartzite
  "/images/categories/slate", // shows a Kota-type limestone
  "/images/categories/stone-tiles", // shows a granite slab
  "/images/products/honey-onyx-translucent", // shows travertine
  "/images/products/kund-black-slate", // shows a Kota-type limestone
  "/images/products/rajasthan-green-marble", // shows white marble
  "/images/products/agra-red-sandstone", // same photo as Dholpur beige
  "/images/products/hand-carved-sandstone-jaali", // same photo as Dholpur beige
]);

/** Returns the URL, or null when it is a known mislabelled stone photo. */
export function safeStoneImage(url: string | null | undefined): string | null {
  if (!url) return null;
  let path = url;
  try {
    path = new URL(url, "https://www.stonesdekho.com").pathname;
  } catch {
    /* keep raw value */
  }
  const stem = path.replace(/\.(jpe?g|png|webp|avif)$/i, "");
  return MISLABELLED_IMAGES.has(stem) ? null : url;
}

/**
 * Category and variety photos. A slug is listed only when the photo shows that
 * exact stone; everything else gets the brand placeholder instead of a photo of
 * some other stone.
 */
export const CATEGORY_IMAGES: Record<string, string> = {
  // Main categories
  sandstone: "/images/categories/sandstone.jpg",
  marble: "/images/categories/marble.jpg",
  granite: "/images/categories/granite.jpg",
  travertine: "/images/categories/travertine.jpg",
  limestone: "/images/categories/limestone.jpg",
  quartzite: "/images/categories/quartzite.jpg",
  "natural-stone-slabs": "/images/categories/natural-stone-slabs.jpg",
  "stone-blocks": "/images/categories/stone-blocks.jpg",
  "decorative-stone": "/images/categories/decorative-stone.jpg",
  "custom-stone-products": "/images/categories/custom-stone-products.jpg",

  // Varieties with a photo of that exact stone
  "dholpur-beige": "/images/products/dholpur-beige-sandstone.jpg",
  "indian-white-marble": "/images/products/makrana-white-marble.jpg",
  "south-india-granite": "/images/products/black-galaxy-granite.jpg",
  "classic-cream-travertine": "/images/products/classic-travertine-slab.jpg",
  "kota-blue": "/images/products/kota-blue-limestone.jpg",
};

// ─── Products ─────────────────────────────────────────────────────────────────

export const PRODUCT_IMAGES: Record<string, string> = {
  "makrana-white-marble": "/images/products/makrana-white-marble.jpg",
  "black-galaxy-granite": "/images/products/black-galaxy-granite.jpg",
  "dholpur-beige-sandstone": "/images/products/dholpur-beige-sandstone.jpg",
  "rajasthan-green-marble": "/images/products/rajasthan-green-marble.jpg",
  "kota-blue-limestone": "/images/products/kota-blue-limestone.jpg",
  "agra-red-sandstone": "/images/products/agra-red-sandstone.jpg",
  "classic-travertine-slab": "/images/products/classic-travertine-slab.jpg",
  "honey-onyx-translucent": "/images/products/honey-onyx-translucent.jpg",
  "silver-white-quartzite": "/images/products/silver-white-quartzite.jpg",
  "kund-black-slate": "/images/products/kund-black-slate.jpg",
  "raw-quarry-granite-blocks": "/images/products/raw-quarry-granite-blocks.jpg",
  "hand-carved-sandstone-jaali": "/images/products/hand-carved-sandstone-jaali.jpg",
};

// ─── Suppliers ────────────────────────────────────────────────────────────────

export const SUPPLIER_ASSETS: Record<string, { cover: string; logo: string }> = {
  "royal-makrana-marbles": {
    cover: "/images/hero/stone-quarry-hero.jpg",
    logo: "/images/products/makrana-white-marble.jpg",
  },
  "galaxy-granite-exports": {
    cover: "/images/suppliers/granite-processing-factory.jpg",
    logo: "/images/products/black-galaxy-granite.jpg",
  },
  "thar-sandstone-industries": {
    cover: "/images/hero/stone-quarry-hero.jpg",
    logo: "/images/products/dholpur-beige-sandstone.jpg",
  },
  "deccan-limestone-processors": {
    cover: "/images/suppliers/marble-processing-factory.jpg",
    logo: "/images/products/kota-blue-limestone.jpg",
  },
};

// ─── Helper Functions ─────────────────────────────────────────────────────────

export function getCategoryFallbackImage(slug: string): string | null {
  return CATEGORY_IMAGES[slug] ?? null;
}

/**
 * A product only ever shows its own photos. Without one we show the brand
 * placeholder — never a generic photo of its material, which would look like
 * this product.
 */
export function getProductFallbackImage(
  slug: string,
  _materialType?: string | null,
): string | null {
  return safeStoneImage(PRODUCT_IMAGES[slug]);
}

export function getProductGalleryImages(
  slug: string,
  _materialType?: string | null,
  primaryImage?: string | null,
): Array<{ src: string; altText: string | null; isPrimary?: boolean }> {
  const main = safeStoneImage(primaryImage) ?? getProductFallbackImage(slug);
  return main ? [{ src: main, altText: null, isPrimary: true }] : [];
}

/**
 * Image for a category or variety card. Photos uploaded through the admin
 * (Supabase storage) are used as given; the shared files in /public/images are
 * used only when listed for this exact slug in CATEGORY_IMAGES.
 */
export function getCategoryImage(slug: string, imageUrl?: string | null): string | null {
  if (imageUrl && !imageUrl.startsWith("/")) return safeStoneImage(imageUrl);
  return getCategoryFallbackImage(slug);
}

export function getSupplierFallbackCover(slug: string, businessType?: string | null): string {
  if (SUPPLIER_ASSETS[slug]?.cover) return SUPPLIER_ASSETS[slug].cover;
  if (businessType?.includes("granite")) return "/images/suppliers/granite-processing-factory.jpg";
  if (businessType?.includes("quarry")) return "/images/hero/stone-quarry-hero.jpg";
  return "/images/suppliers/marble-processing-factory.jpg";
}

export function getSupplierFallbackLogo(slug: string): string | null {
  if (SUPPLIER_ASSETS[slug]?.logo) return SUPPLIER_ASSETS[slug].logo;
  return null;
}
