import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@stone/database/server";
import { submitToIndexNow } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** How far back to look for changed pages. A little over a day so a late run misses nothing. */
const LOOKBACK_HOURS = 26;

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return process.env.NODE_ENV !== "production";
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  return bearer === secret || request.headers.get("x-cron-secret")?.trim() === secret;
}

/**
 * Daily job (see vercel.json): tells Bing/IndexNow about public pages that
 * changed in the last day — new or edited products, supplier profiles and
 * categories — plus the home and listing pages. Does nothing until
 * INDEXNOW_API_KEY is set.
 */
export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const since = new Date(Date.now() - LOOKBACK_HOURS * 3600 * 1000).toISOString();
  const urls = new Set<string>(["/", "/products", "/categories", "/suppliers"]);

  try {
    const supabase = createClient({ getAll: () => [], setAll: () => {} });
    const [products, sellers, categories] = await Promise.all([
      supabase
        .from("products")
        .select("slug")
        .eq("moderation_status", "approved")
        .not("published_at", "is", null)
        .not("slug", "ilike", "test-%")
        .gte("updated_at", since)
        .limit(500),
      // The public seller view has no updated_at; there are few suppliers, so send them all.
      supabase.from("public_seller_profiles").select("slug").limit(200),
      supabase.from("categories").select("slug, updated_at").eq("is_active", true).gte("updated_at", since).limit(200),
    ]);
    for (const p of products.data ?? []) if (p.slug) urls.add(`/products/${p.slug}`);
    for (const s of sellers.data ?? []) if (s.slug) urls.add(`/suppliers/${s.slug}`);
    for (const c of categories.data ?? []) if (c.slug) urls.add(`/categories/${c.slug}`);
  } catch (err) {
    console.error("[cron/indexnow] could not read changed pages", err);
  }

  const result = await submitToIndexNow([...urls]);
  return NextResponse.json({ ...result, urls: urls.size }, { status: result.ok || result.status === 0 ? 200 : 502 });
}
