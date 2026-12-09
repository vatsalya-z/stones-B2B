import React, { type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { cn } from "@stone/ui";
import { CookieSanitizer } from "@/components/common/CookieSanitizer";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import "../styles/globals.css";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";
import { getSiteUrl } from "@/lib/seo/constants";
import { BRAND_COPY } from "@stone/utils";
import { MotionProvider } from "@/components/motion/reveal";

const brandSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = getSiteUrl();
const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
  "DPwMdlqsLm12PFlduroyD3b6a7AROI8slDZLqCibbpI";

export const viewport: Viewport = {
  themeColor: "#1F4D3F",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: BRAND_COPY.title,
    template: "%s | StonesDekho",
  },
  description: BRAND_COPY.description,
  applicationName: BRAND_COPY.name,
  keywords: [
    "natural stone marketplace",
    "stone B2B marketplace India",
    "marble suppliers India",
    "granite suppliers India",
    "sandstone suppliers",
    "Kota stone",
    "Makrana marble",
    "stone quotes",
  ],
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    siteName: BRAND_COPY.name,
    title: BRAND_COPY.title,
    description: BRAND_COPY.description,
    type: "website",
    locale: BRAND_COPY.locale,
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND_COPY.title,
    description: BRAND_COPY.description,
  },
  alternates: {
    types: { "text/plain": [{ url: "/llms.txt", title: "llms.txt" }] },
  },
  icons: {
    icon: "/icon.svg",
  },
  ...(googleSiteVerification
    ? {
        verification: {
          google: googleSiteVerification,
        },
      }
    : {}),
};

/**
 * Global Root Layout
 *
 * Houses ONLY global document structure:
 * - HTML and body tags
 * - Global CSS stylesheet (Tailwind base, fonts, utilities)
 * - Metadata definitions
 *
 * Navigation is strictly decoupled:
 * - Public Marketplace routes render SiteHeader & SiteFooter via app/(public)/layout.tsx
 * - Buyer routes render BuyerShell via app/buyer/layout.tsx
 * - Seller routes render SellerShell via app/seller/layout.tsx
 * - Admin routes render AdminShell via app/admin/layout.tsx
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={cn("h-full", brandSans.variable)}>
      <body
        suppressHydrationWarning
        className={cn("min-h-full bg-stone-50 font-sans text-stone-900 antialiased")}
      >
        <CookieSanitizer />
        <GoogleAnalytics />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
