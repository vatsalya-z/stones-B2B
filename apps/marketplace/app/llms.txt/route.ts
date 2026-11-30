import { NextResponse } from "next/server";
import { getActiveCategories, ALL_PRODUCT_FORMS } from "@/lib/db";
import { BUSINESS_INFO, getSiteUrl } from "@/lib/seo/constants";

export const revalidate = 3600;

export async function GET() {
  const base = getSiteUrl();
  const categories = await getActiveCategories(null).catch(() => []);

  const lines: string[] = [
    `# ${BUSINESS_INFO.name}`,
    "",
    `> India's B2B natural stone procurement marketplace connecting global architects, contractors, builders, and importers directly with verified Indian quarries, gangsaw processors, and stone exporters.`,
    "",
    `StonesDekho operates on a direct-quarry RFQ model without public retail price lists. Buyers submit project specifications and Bills of Quantities (BOQ) to receive custom factory quotations.`,
    "",
    `## Core Marketplace URLs`,
    `- [Home & Live Catalogue](${base}): Search and filter verified natural stone slabs, tiles, blocks, and carved articles.`,
    `- [Stone Categories Directory](${base}/categories): Browse all 10 geological stone families and their regional Indian and imported varieties.`,
    `- [All Products Directory](${base}/products): Filter architectural stone inventory by material, colour, finish, origin, thickness, and stock status.`,
    `- [Verified Suppliers Directory](${base}/suppliers): GST-verified Indian quarry owners, factories, and export houses.`,
    `- [How Procurement Works](${base}/how-it-works): 4-step B2B procurement workflow, sampling, BOQ quotations, and container loading.`,
    `- [Request a Bulk Quote](${base}/request-quote): Submit direct B2B RFQs to verified quarries.`,
    `- [About StonesDekho](${base}/about): Platform mission, verification standards, and trade operations.`,
    `- [Contact Trade Desk](${base}/contact): ${BUSINESS_INFO.streetAddress}, ${BUSINESS_INFO.city}, ${BUSINESS_INFO.region} ${BUSINESS_INFO.postalCode}, India (${BUSINESS_INFO.email}).`,
    "",
    `## Main Stone Categories`,
    ...categories.map(
      (c) => `- [${c.name}](${base}/categories/${c.slug}): ${c.description || `${c.name} slabs, tiles, and blocks from verified suppliers.`}`,
    ),
    "",
    `## Supported Product Forms`,
    ...ALL_PRODUCT_FORMS.map((f) => `- **${f.name}**: ${f.description}`),
    "",
    `## Additional Resources`,
    `- [Full Structured Catalogue for LLMs](${base}/llms-full.txt): Extended reference covering all stone varieties, forms, and technical procurement specifications.`,
    `- [XML Sitemap](${base}/sitemap.xml): Canonical indexable URLs across categories, varieties, forms, products, and suppliers.`,
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
