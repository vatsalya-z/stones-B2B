import { NextResponse } from "next/server";

/**
 * Serves the IndexNow key verification text file when INDEXNOW_API_KEY is configured.
 * Paired with a root rewrite in next.config.mjs: /<INDEXNOW_API_KEY>.txt -> /api/seo/indexnow-key
 */
export async function GET() {
  const key = process.env.INDEXNOW_API_KEY?.trim();
  if (!key) {
    return new NextResponse("IndexNow key not configured", { status: 404 });
  }

  return new NextResponse(key, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
