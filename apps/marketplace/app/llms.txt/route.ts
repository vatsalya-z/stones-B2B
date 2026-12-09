import { NextResponse } from "next/server";
import { BRAND_COPY, getPortalUrl } from "@stone/utils";
import { getActiveCategories, ALL_PRODUCT_FORMS } from "@/lib/db";
import { STONE_HUBS_INDIA } from "@/lib/stone-catalogue";
import { BUSINESS_INFO, getSiteUrl } from "@/lib/seo/constants";

export const revalidate = 3600;

/**
 * llms.txt (https://llmstxt.org): a short, factual guide to the site for AI
 * assistants and AI search. Keep every line true for the live product;
 * wording comes from BRAND_COPY in @stone/utils.
 */
export async function GET() {
  const base = getSiteUrl();
  const categories = (await getActiveCategories(null).catch(() => [])).filter((c) => !c.parent_id);

  const lines: string[] = [
    `# ${BRAND_COPY.name}`,
    "",
    `> ${BRAND_COPY.tagline}. ${BRAND_COPY.description}`,
    "",
    BRAND_COPY.longDescription,
    "",
    "## Key facts",
    `- Website: ${base}`,
    `- What it is: an online B2B marketplace for natural stone from India (marble, granite, sandstone, limestone, slate, quartzite, onyx and more).`,
    "- How buying works: search listings, post one requirement, receive quotes from suppliers, then agree price, samples and delivery directly with the supplier.",
    "- Payments: StonesDekho does not collect payment; buyer and supplier settle directly.",
    "- Suppliers: Indian stone suppliers list products and reply to buyer enquiries from a seller account. A Verified badge means StonesDekho has reviewed the supplier's business documents.",
    `- Contact: ${BUSINESS_INFO.supportEmail} or ${base}/contact`,
    "",
    "## Main pages",
    `- [Home](${base}): search stone and post a requirement.`,
    `- [Stone categories](${base}/categories): all stone types and varieties.`,
    `- [Products](${base}/products): listings with filters for stone, colour, finish and origin.`,
    `- [Suppliers](${base}/suppliers): supplier profiles.`,
    `- [Post a requirement](${base}/request-quote): one form, quotes from suppliers.`,
    `- [How it works](${base}/how-it-works): the buying steps in detail.`,
    `- [About](${base}/about): what StonesDekho is.`,
    `- [Sell on StonesDekho](${getPortalUrl("seller", "/register")}): supplier registration.`,
    "",
    "## Stone categories",
    ...categories.map(
      (c) => `- [${c.name}](${base}/categories/${c.slug}): ${c.description || `${c.name} from Indian suppliers.`}`,
    ),
    "",
    "## Product forms",
    ...ALL_PRODUCT_FORMS.map((f) => `- ${f.name}: ${f.description}`),
    "",
    "## Indian stone hubs covered",
    ...STONE_HUBS_INDIA.map((h) => `- ${h.name}, ${h.state}: ${h.knownFor}`),
    "",
    "## Optional",
    `- [Full reference](${base}/llms-full.txt): every category, variety and form page.`,
    `- [Sitemap](${base}/sitemap.xml)`,
  ];

  return new NextResponse(lines.join("\n") + "\n", {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
