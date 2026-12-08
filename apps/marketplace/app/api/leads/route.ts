import { NextResponse, type NextRequest } from "next/server";
import { SlidingWindowRateLimiter } from "@/lib/rate-limit";
import { saveSiteLead } from "@/lib/site-leads";

const limiter = new SlidingWindowRateLimiter({ windowMs: 10 * 60 * 1000, maxRequests: 5 });

function clientIp(request: NextRequest): string {
  return request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/**
 * POST /api/leads
 * Saves a lead from the website chat assistant or the mobile app Help screen. Returns 201 only when the row
 * was written, so the widget never tells a visitor "sent" when it was not.
 */
export async function POST(request: NextRequest) {
  const rate = limiter.check(`lead:${clientIp(request)}`, "ip");
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  // The mobile app's Help screen sends channel "app"; everything else is the website assistant.
  const source = payload.channel === "app" ? "mobile_app" : "chatbot";
  const result = await saveSiteLead({ ...payload, channel: undefined, source });
  if (!result.ok) {
    return NextResponse.json({ error: result.error, fieldErrors: result.fieldErrors }, { status: result.fieldErrors ? 400 : 500 });
  }
  return NextResponse.json({ id: result.id }, { status: 201 });
}
