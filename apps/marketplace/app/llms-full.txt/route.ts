import { NextResponse } from "next/server";
import {
  ALL_PRODUCT_FORMS,
  ARTICLES_ENABLED_VARIETY_SLUGS,
  getActiveCategories,
} from "@/lib/db";
import { BRAND_COPY } from "@stone/utils";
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
    `# ${BRAND_COPY.name} — full reference`,
    "",
    `> ${BRAND_COPY.tagline}. ${BRAND_COPY.description}`,
    "",
    BRAND_COPY.longDescription,
    "",
    "## About",
    `- Name: ${BRAND_COPY.name}`,
    `- Website: ${base}`,
    `- Email: ${BUSINESS_INFO.supportEmail}`,
    "- Model: B2B listings plus requirements (RFQs). Suppliers quote per requirement; there is no public retail price list for most stone.",
    "- Payments: not handled by StonesDekho; buyer and supplier deal directly.",
    "",
    "## Stone categories, varieties and product forms",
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
    `1. **Search:** filter listings by stone type, origin, colour, finish and form.`,
    `2. **Check the supplier:** a Verified badge means StonesDekho has reviewed the supplier's business documents.`,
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
