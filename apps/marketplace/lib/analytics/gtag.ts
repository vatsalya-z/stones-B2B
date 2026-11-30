"use client";

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";

export const GTM_ID =
  process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-5PK7XLWS";

declare global {
  interface Window {
    gtag?: (
      command: "config" | "event" | "js" | "consent",
      targetId: string | Date,
      params?: Record<string, unknown>,
    ) => void;
    dataLayer?: unknown[];
  }
}

export function isGaEnabled(): boolean {
  return Boolean(GA_MEASUREMENT_ID || GTM_ID) && typeof window !== "undefined";
}

export function trackPageView(url: string): void {
  if (!isGaEnabled()) return;
  if (GA_MEASUREMENT_ID && window.gtag) {
    window.gtag("config", GA_MEASUREMENT_ID, {
      page_path: url,
    });
  } else if (GTM_ID && window.dataLayer) {
    window.dataLayer.push({
      event: "page_view",
      page_path: url,
    });
  }
}

export function trackViewItem(item: {
  id: string;
  name: string;
  category?: string | null;
}): void {
  if (!isGaEnabled() || !window.gtag) return;
  window.gtag("event", "view_item", {
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_category: item.category ?? undefined,
      },
    ],
  });
}

export function trackGenerateLead(params: {
  leadSource: string;
  productSlug?: string;
  supplierSlug?: string;
}): void {
  if (!isGaEnabled() || !window.gtag) return;
  window.gtag("event", "generate_lead", {
    lead_source: params.leadSource,
    product_slug: params.productSlug,
    supplier_slug: params.supplierSlug,
  });
}

export function trackSearch(searchTerm: string): void {
  if (!isGaEnabled() || !window.gtag || !searchTerm.trim()) return;
  window.gtag("event", "search", {
    search_term: searchTerm.trim(),
  });
}

export function trackContactClick(method: string): void {
  if (!isGaEnabled() || !window.gtag) return;
  window.gtag("event", "contact_click", {
    method,
  });
}
