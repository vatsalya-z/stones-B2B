import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo/constants";

/** Private areas: accounts, dashboards, APIs and internal search result pages. */
const DISALLOWED_PATHS = [
  "/dashboard/",
  "/seller/",
  "/buyer/",
  "/admin/",
  "/auth/",
  "/api/",
  "/profile",
  "/unauthorized",
  "/search",
];

/**
 * Search engines and AI search / answer crawlers we want to read the public
 * catalogue, so StonesDekho can appear in Google, Bing, ChatGPT search,
 * Perplexity, Claude, Gemini, Copilot and Apple results.
 */
const SEARCH_AND_AI_AGENTS = [
  "Googlebot",
  "Bingbot",
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
  "Amazonbot",
  "meta-externalagent",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
];

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOWED_PATHS },
      { userAgent: SEARCH_AND_AI_AGENTS, allow: ["/", "/llms.txt", "/llms-full.txt"], disallow: DISALLOWED_PATHS },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
