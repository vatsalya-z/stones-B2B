import { NextResponse } from "next/server";
import {
  ALL_PRODUCT_FORMS,
  ARTICLES_ENABLED_VARIETY_SLUGS,
  getActiveCategories,
} from "@/lib/db";
import { BUSINESS_INFO, getSiteUrl } from "@/lib/seo/constants";

export const revalidate = 3600;

export async function GET() {
  const base = getSiteUrl();
  const allCategories = await getActiveCategories().catch(() => []);
  const parents = allCategories.filter((c) => !c.parent_id);
  const childrenByParent = new Map<string, typeof allCategories>();

  for (const cat of allCategories) {
    if (!cat.parent_id) continue;
    const list = childrenByParent.get(cat.parent_id) ?? [];
    list.push(cat);
    childrenByParent.set(cat.parent_id, list);
  }

  const sections: string[] = [
    `# ${BUSINESS_INFO.name} — Complete B2B Natural Stone Reference`,
    "",
    `> Authoritative taxonomy, procurement workflow, and entity reference for ${BUSINESS_INFO.name} (${base}).`,
    "",
    `## Organization & Trade Operations`,
    `- **Brand:** ${BUSINESS_INFO.name}`,
    `- **Headquarters:** ${BUSINESS_INFO.streetAddress}, ${BUSINESS_INFO.city}, ${BUSINESS_INFO.region} — ${BUSINESS_INFO.postalCode}, India`,
    `- **Email:** ${BUSINESS_INFO.email}`,
    `- **Support Email:** ${BUSINESS_INFO.supportEmail}`,
    `- **Commercial Model:** Direct B2B quotation & RFQ marketplace (no public retail price lists; custom thickness, finish, and container-load pricing quoted per project).`,
    `- **Markets Served:** India (${BUSINESS_INFO.areaServed.join(", ")})`,
    "",
    `## Stone Taxonomy (Categories, Varieties & Eligible Product Forms)`,
  ];

  for (const parent of parents) {
    const children = childrenByParent.get(parent.id) ?? [];
    sections.push(`### ${parent.name} (${base}/categories/${parent.slug})`);
    if (parent.description) {
      sections.push(parent.description);
    }
    if (children.length > 0) {
      sections.push("");
      for (const child of children) {
        const forms = ALL_PRODUCT_FORMS.filter(
          (f) => f.slug !== "articles" || ARTICLES_ENABLED_VARIETY_SLUGS.has(child.slug),
        ).map((f) => `[${f.name}](${base}/categories/${parent.slug}/${child.slug}/${f.slug})`);
        sections.push(
          `- **${child.name}** ([Overview](${base}/categories/${parent.slug}/${child.slug})): ${forms.join(" · ")}`,
        );
      }
    }
    sections.push("");
  }

  sections.push(
    `## How buying works`,
    `1. **Discovery & Specification Filtering:** Filter by geological stone type, quarry origin (Makrana, Kishangarh, Dholpur, Jodhpur, Kota, Ongole, Kund), thickness (10mm–50mm), finish (Mirror Polished, Honed, Natural Cleft, Flamed, Leathered, Sandblasted), and form.`,
    `2. **Supplier Verification:** Suppliers with the Verified badge have had their GST registration and business documents checked by StonesDekho.`,
    `3. **Requirement & Quotes:** Buyers post a requirement or send an enquiry; suppliers reply with quotes in the buyer dashboard.`,
    `4. **Deal:** Buyer and supplier agree price, payment and delivery directly. StonesDekho does not take payments at present.`,
  );

  return new NextResponse(sections.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
