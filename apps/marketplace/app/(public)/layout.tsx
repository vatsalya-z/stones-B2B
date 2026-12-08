import React, { type ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { RfqModalWrapper } from "@/features/rfq/rfq-modal-wrapper";
import { ChatWidget } from "@/components/chat/chat-widget";

/**
 * Public Marketplace Layout
 *
 * Dedicated layout for all public marketplace routes:
 * - Homepage (/)
 * - Products (/products, /products/[slug], /products/[slug]/enquiry)
 * - Categories (/categories, /categories/[slug])
 * - Suppliers (/suppliers, /suppliers/[slug])
 * - Informational & Legal (/about, /contact, /privacy, /terms)
 * - Search (/search)
 * - Unauthorized (/unauthorized)
 *
 * Excludes all authenticated portal dashboards (Buyer, Seller, Admin)
 * so the public navbar never leaks into authenticated workspaces.
 */
export default function PublicMarketplaceLayout({ children }: { children: ReactNode }) {
  return (
    <RfqModalWrapper>
      <div className="flex min-h-screen flex-col overflow-x-hidden bg-stone-50 pb-[calc(4rem+env(safe-area-inset-bottom))] text-stone-900 lg:pb-0">
        <SiteHeader />
        <main className="flex-1 overflow-x-hidden">{children}</main>
        <SiteFooter />
      </div>
      <ChatWidget />
    </RfqModalWrapper>
  );
}
