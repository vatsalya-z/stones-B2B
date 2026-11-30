import { getSiteUrl } from "./constants";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

const DISALLOWED_PREFIXES = [
  "/admin",
  "/seller",
  "/buyer",
  "/auth",
  "/api",
  "/dashboard",
  "/profile",
  "/unauthorized",
  "/search",
];

export interface IndexNowResult {
  submitted: number;
  skipped: number;
  ok: boolean;
  status: number;
  message: string;
}

export function isIndexablePublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const siteHost = new URL(getSiteUrl()).host;
    if (parsed.host !== siteHost && parsed.hostname !== "stonesdekho.com") {
      return false;
    }
    return !DISALLOWED_PREFIXES.some((prefix) => parsed.pathname.startsWith(prefix));
  } catch {
    return false;
  }
}

function normalizeUrlList(urls: string[]): { valid: string[]; skipped: number } {
  const base = getSiteUrl();
  const seen = new Set<string>();
  let skipped = 0;

  for (const raw of urls) {
    const candidate = raw.startsWith("http")
      ? raw
      : `${base}${raw.startsWith("/") ? raw : `/${raw}`}`;
    if (!isIndexablePublicUrl(candidate)) {
      skipped++;
      continue;
    }
    seen.add(candidate.replace(/\/+$/, "") || base);
  }

  return { valid: Array.from(seen), skipped };
}

/**
 * Submit newly created, updated, or deleted public URLs to Bing IndexNow.
 * Requires INDEXNOW_API_KEY in server environment variables.
 * Never exposes secrets or submits private/auth/noindex URLs.
 */
export async function submitToIndexNow(urls: string[]): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_API_KEY?.trim();
  const { valid, skipped } = normalizeUrlList(urls);

  if (!key) {
    return {
      submitted: 0,
      skipped: urls.length,
      ok: false,
      status: 0,
      message: "INDEXNOW_API_KEY is not configured; submission skipped.",
    };
  }

  if (valid.length === 0) {
    return {
      submitted: 0,
      skipped,
      ok: true,
      status: 204,
      message: "No eligible public URLs to submit.",
    };
  }

  const siteUrl = getSiteUrl();
  const host = new URL(siteUrl).host;
  const payload = {
    host,
    key,
    keyLocation: `${siteUrl}/${key}.txt`,
    urlList: valid.slice(0, 10_000),
  };

  let lastStatus = 0;
  let lastText = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(INDEXNOW_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload),
      });
      lastStatus = res.status;
      if (res.ok || res.status === 202) {
        return {
          submitted: payload.urlList.length,
          skipped,
          ok: true,
          status: res.status,
          message: `Submitted ${payload.urlList.length} URL(s) to IndexNow.`,
        };
      }
      lastText = await res.text().catch(() => "");
      if (res.status < 500 && res.status !== 429) {
        break;
      }
    } catch (err) {
      lastText = err instanceof Error ? err.message : String(err);
    }
  }

  console.error("[indexnow] submission failed:", { status: lastStatus, detail: lastText });
  return {
    submitted: 0,
    skipped,
    ok: false,
    status: lastStatus,
    message: lastText || `IndexNow returned HTTP ${lastStatus}`,
  };
}
