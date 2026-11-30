import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { submitToIndexNow } from "@/lib/seo/indexnow";

const indexNowBodySchema = z.object({
  urls: z.array(z.string().min(1).max(2048)).min(1).max(500),
});

/**
 * Server-side Bing IndexNow submission endpoint.
 * Protected by INDEXNOW_ADMIN_SECRET header (`x-indexnow-secret` or Bearer token).
 */
export async function POST(request: NextRequest) {
  const configuredSecret = process.env.INDEXNOW_ADMIN_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json(
      { error: "IndexNow webhook secret is not configured." },
      { status: 503 },
    );
  }

  const provided =
    request.headers.get("x-indexnow-secret")?.trim() ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";

  if (!provided || provided !== configuredSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = indexNowBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid URLs payload." },
      { status: 400 },
    );
  }

  const result = await submitToIndexNow(parsed.data.urls);
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
