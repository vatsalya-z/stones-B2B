import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

/**
 * Landing URL of the password-reset email.
 *
 * Supabase sends either `?code=` (PKCE) or `?token_hash=&type=recovery`.
 * We exchange it for a session on the server (so the session cookie is set
 * for this portal) and then show the "choose a new password" form.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const supabase = await getSupabaseServerClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/reset-password", origin));
    console.error("[Password Reset Callback Error]:", error.message);
  } else if (tokenHash && type === "recovery") {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
    if (!error) return NextResponse.redirect(new URL("/reset-password", origin));
    console.error("[Password Reset Callback Error]:", error.message);
  }

  return NextResponse.redirect(new URL("/forgot-password?error=expired", origin));
}
