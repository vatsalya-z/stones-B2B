import type { MetadataRoute } from "next";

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

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://stonesdekho.com").replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: ["GPTBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Google-Extended"],
        allow: ["/", "/categories/", "/products/", "/suppliers/", "/how-it-works", "/about", "/llms.txt", "/llms-full.txt"],
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
