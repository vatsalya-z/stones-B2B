import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { SlidingWindowRateLimiter, getClientIp } from "@/lib/rate-limit";

const limiter = new SlidingWindowRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 3 });

/** POST /api/auth/resend — send the sign-up confirmation email again. Same answer whether or not the email exists. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter the email you signed up with." }, { status: 400 });
  }
  if (!limiter.check(`resend:${getClientIp(request)}:${email}`, "combined").allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait 15 minutes and try again." }, { status: 429 });
  }
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${request.nextUrl.origin}/auth/callback?next=${encodeURIComponent("/seller/dashboard")}` },
  });
  if (error && (error.name === "AuthRetryableFetchError" || /fetch failed/i.test(error.message))) {
    return NextResponse.json({ error: "Could not reach the server. Please try again in a moment." }, { status: 503 });
  }
  if (error) console.error("[seller resend]", error.name, error.message);
  return NextResponse.json({ ok: true });
}
