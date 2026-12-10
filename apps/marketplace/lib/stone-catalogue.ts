/**
 * Static browse data for the public site: main stone categories and the Indian
 * stone trading hubs. Used by the homepage, header menus and footer so every
 * entry point lists the same categories in the same order.
 */

export interface StoneCategoryLink {
  name: string;
  slug: string;
  /** null when we have no true photo of this stone. */
  image: string | null;
  examples: string;
}

export const MAIN_STONE_CATEGORIES: StoneCategoryLink[] = [
  {
    name: "Marble",
    slug: "marble",
    image: "/images/categories/marble-macro.jpg",
    examples: "Makrana white, Ambaji, Udaipur green",
  },
  {
    name: "Granite",
    slug: "granite",
    image: "/images/categories/granite-macro.jpg",
    examples: "Black galaxy, Steel grey, Tan brown",
  },
  {
    name: "Sandstone",
    slug: "sandstone",
    image: "/images/categories/sandstone-macro.jpg",
    examples: "Dholpur beige, Agra red, Mint",
  },
  {
    name: "Limestone",
    slug: "limestone",
    image: "/images/categories/limestone-macro.jpg",
    examples: "Kota blue, Kota brown, Jaisalmer",
  },
  {
    name: "Slate",
    slug: "slate",
    image: "/images/categories/slate-macro.jpg",
    examples: "Kund black, Peacock, Rustic",
  },
  {
    name: "Quartzite",
    slug: "quartzite",
    image: "/images/categories/quartzite-macro.jpg",
    examples: "Silver shine, Golden, Galaxy",
  },
  { name: "Onyx", slug: "onyx", image: null, examples: "Honey, White, Green onyx" },
  {
    name: "Slabs",
    slug: "natural-stone-slabs",
    image: "/images/categories/natural-stone-slabs.webp",
    examples: "Gangsaw and cutter slabs",
  },
  {
    name: "Semi-precious",
    slug: "semi-precious-stone",
    image: null,
    examples: "Agate, Amethyst, Lapis",
  },
  { name: "Stone tiles", slug: "stone-tiles", image: null, examples: "Flooring, cladding, paving" },
  {
    name: "Blocks",
    slug: "stone-blocks",
    image: "/images/categories/stone-blocks.webp",
    examples: "Raw and dressed quarry blocks",
  },
  {
    name: "Custom work",
    slug: "custom-stone-products",
    image: "/images/categories/custom-stone-products.webp",
    examples: "Carving, inlay, jaali, CNC",
  },
];

export interface StoneHub {
  name: string;
  state: string;
  knownFor: string;
}

export const STONE_HUBS_INDIA: StoneHub[] = [
  { name: "Makrana", state: "Rajasthan", knownFor: "White marble" },
  { name: "Kishangarh", state: "Rajasthan", knownFor: "Marble market, imported marble" },
  { name: "Udaipur", state: "Rajasthan", knownFor: "Green marble, quartzite" },
  { name: "Rajsamand", state: "Rajasthan", knownFor: "Marble blocks and slabs" },
  { name: "Jalore", state: "Rajasthan", knownFor: "Granite" },
  { name: "Kota", state: "Rajasthan", knownFor: "Kota stone" },
  { name: "Bijolia", state: "Rajasthan", knownFor: "Sandstone" },
  { name: "Dholpur", state: "Rajasthan", knownFor: "Beige and red sandstone" },
  { name: "Khammam", state: "Telangana", knownFor: "Black granite" },
  { name: "Ongole", state: "Andhra Pradesh", knownFor: "Black galaxy granite" },
  { name: "Hosur", state: "Tamil Nadu", knownFor: "Granite slabs" },
  { name: "Silvassa", state: "Dadra & Nagar Haveli", knownFor: "Imported marble processing" },
];
