import { BRAND_COPY } from "@stone/utils";

export const SITE_NAME = BRAND_COPY.name;

/**
 * Canonical public URL for SEO (metadata, sitemap, robots, JSON-LD, llms.txt).
 * The apex domain redirects to www, so an apex value in NEXT_PUBLIC_SITE_URL is
 * upgraded to www here; search engines should only ever see one host.
 */
export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || BRAND_COPY.siteUrl).replace(/\/+$/, "");
  try {
    const url = new URL(raw);
    if (url.hostname === "stonesdekho.com") url.hostname = "www.stonesdekho.com";
    if (url.hostname === "www.stonesdekho.com") url.protocol = "https:";
    return url.origin;
  } catch {
    return BRAND_COPY.siteUrl;
  }
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? base : `${base}${normalized}`;
}

export const ORGANIZATION_ID = "https://www.stonesdekho.com/#organization";
export const WEBSITE_ID = "https://www.stonesdekho.com/#website";
export const LOCAL_BUSINESS_ID = "https://www.stonesdekho.com/#localbusiness";

export const BUSINESS_INFO = {
  name: "StonesDekho",
  legalName: "StonesDekho B2B Natural Stone Marketplace",
  email: "trade@stonesdekho.com",
  supportEmail: "support@stonesdekho.com",
  streetAddress: "RIICO Industrial Area, Stone Park",
  city: "Jaipur",
  region: "Rajasthan",
  postalCode: "302022",
  country: "IN",
  areaServed: ["IN", "US", "AE", "GB", "EU", "AU"],
} as const;
