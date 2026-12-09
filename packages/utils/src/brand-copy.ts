/**
 * StonesDekho brand copy — the ONE place for name, tagline and description.
 *
 * Every app (marketplace metadata, JSON-LD, llms.txt, footer, seller/admin
 * login, mobile app, visiting card) should read from here instead of writing
 * its own wording. Change it here and it changes everywhere.
 *
 * Rules for this copy (see docs/DESIGN_LOCK.md):
 * - Say only what the product actually does today. No made-up numbers,
 *   awards, "verified" claims or addresses.
 * - Keep `description` under 160 characters (search snippet length).
 */
export const BRAND_COPY = {
  name: "StonesDekho",
  /** Short line used under the logo, on the card and in titles. */
  tagline: "India's Stone B2B Marketplace",
  /** Three-step promise, matching "How it works": search, compare quotes, deal directly. */
  motto: "Source · Compare · Deal",
  /** Homepage hero headline. */
  headline: "Natural stone, straight from India's quarries",
  /** Default page title. */
  title: "StonesDekho — India's Stone B2B Marketplace",
  /** Meta description and default share text (≤160 characters). */
  description:
    "India's B2B marketplace for natural stone. Find marble, granite and sandstone from Indian suppliers, post one requirement and compare quotes.",
  /** Longer About text for llms.txt, JSON-LD and the About page. */
  longDescription:
    "StonesDekho is an online B2B marketplace for natural stone from India. Buyers search marble, granite, sandstone, limestone, slate and more, see listings from Indian suppliers, and post one requirement to get quotes they can compare. Price, samples and delivery are agreed directly between buyer and supplier; StonesDekho does not take payment. Suppliers list their stone, receive buyer enquiries and reply with quotes from their seller account.",
  /** Canonical public site. The apex domain redirects here. */
  siteUrl: "https://www.stonesdekho.com",
  locale: "en_IN",
} as const;

export type BrandCopy = typeof BRAND_COPY;
