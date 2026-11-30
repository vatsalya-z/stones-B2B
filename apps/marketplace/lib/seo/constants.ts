export const SITE_NAME = "StonesDekho";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://stonesdekho.com";
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? base : `${base}${normalized}`;
}

export const ORGANIZATION_ID = "https://stonesdekho.com/#organization";
export const WEBSITE_ID = "https://stonesdekho.com/#website";
export const LOCAL_BUSINESS_ID = "https://stonesdekho.com/#localbusiness";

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
