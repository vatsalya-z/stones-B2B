import { NextResponse } from "next/server";

/**
 * Phone (OTP) sign-in is not available yet.
 *
 * This route used to accept any number and any 4-digit code and then sign the
 * visitor into a shared demo buyer account. That was a security hole, so it now
 * refuses every request. Build real phone auth with Supabase phone OTP (MSG91 /
 * Twilio) before turning this back on.
 */
export async function POST() {
  return NextResponse.json(
    { error: "Phone sign-in is not available yet. Please sign in with your email." },
    { status: 410 },
  );
}
