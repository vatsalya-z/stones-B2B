"use server";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase";
import { getTrustedRequestOrigin } from "@/lib/request-origin";
import {
  loginSchema,
  registerSchema,
  sanitizeNextPath,
  type LoginInput,
  type RegisterInput,
} from "@stone/validation";

// ---------------------------------------------------------------------------
// signUp — creates a new Supabase Auth user.
// The `data` payload passes full_name and account_type to the
// handle_new_user trigger which creates the profile + assigns the role.
// ---------------------------------------------------------------------------
export async function signUp(raw: RegisterInput, nextPath?: string | null) {
  try {
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return { error: parsed.error.errors[0]?.message ?? "Invalid input" };
    }
    const { email, password, fullName, accountType } = parsed.data;
    const safeNext = sanitizeNextPath(
      nextPath,
      accountType === "seller" ? "/auth/pending" : "/dashboard"
    );
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://stonesdekho.com";
    const callbackUrl = `${siteUrl}/auth/callback?next=${encodeURIComponent(safeNext)}`;

    const supabase = await getSupabaseServerClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, account_type: accountType },
        emailRedirectTo: callbackUrl,
      },
    });
    if (error) {
      console.error("[SignUp Auth Error]:", error.name, error.message);
      if (
        error.name === "AuthRetryableFetchError" ||
        (typeof error.message === "string" && error.message.toLowerCase().includes("fetch failed"))
      ) {
        return {
          error: "Authentication service is temporarily unreachable. Please check your internet connection and try again.",
        };
      }
      return { error: error.message };
    }
    if (data.session) {
      return { success: true, redirectTo: safeNext };
    }
    return { success: true, redirectTo: "/auth/verify-email" };
  } catch (err: unknown) {
    console.error("[SignUp Unhandled Server Error]:", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "An unexpected error occurred during registration. Please try again.",
    };
  }
}

// ---------------------------------------------------------------------------
// signIn — password authentication with safe post-login return URL.
// ---------------------------------------------------------------------------
export async function signIn(raw: LoginInput, nextPath?: string | null) {
  try {
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return { error: parsed.error.errors[0]?.message ?? "Invalid input" };
    }
    const { email, password } = parsed.data;
    const safeNext = sanitizeNextPath(nextPath, "/dashboard");
    const supabase = await getSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("[SignIn Auth Error]:", error.name, error.message);
      if (
        error.name === "AuthRetryableFetchError" ||
        (typeof error.message === "string" && error.message.toLowerCase().includes("fetch failed"))
      ) {
        return {
          error: "Authentication service is temporarily unreachable. Please check your internet connection and try again.",
        };
      }
      return { error: error.message };
    }
    return { success: true, redirectTo: safeNext };
  } catch (err: unknown) {
    console.error("[SignIn Unhandled Server Error]:", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "An unexpected error occurred during sign-in. Please try again.",
    };
  }
}

// ---------------------------------------------------------------------------
// signOut — invalidates the session and redirects home.
// ---------------------------------------------------------------------------
export async function signOut() {
  const supabase = await getSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ---------------------------------------------------------------------------
// forgotPassword — sends a password reset email with a redirect URL.
// ---------------------------------------------------------------------------
export async function forgotPassword(formData: FormData) {
  const email = (formData.get("email") as string | null)?.trim().toLowerCase() ?? "";
  if (!email) return { error: "Email is required" };
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getTrustedRequestOrigin()}/auth/reset-password`,
  });
  if (error) {
    console.error("[ForgotPassword Auth Error]:", error.name, error.message);
    if (
      error.name === "AuthRetryableFetchError" ||
      (typeof error.message === "string" && error.message.toLowerCase().includes("fetch failed"))
    ) {
      return {
        error: "Authentication service is temporarily unreachable. Please check your internet connection and try again.",
      };
    }
    return { error: error.message };
  }
  return { success: true };
}

// ---------------------------------------------------------------------------
// resetPassword — called after the user clicks the reset link and lands
// on the reset-password page; that page exchanges the token client-side
// (via the Supabase JS client), then calls this action with the new password.
// ---------------------------------------------------------------------------
export async function resetPassword(formData: FormData) {
  const password = (formData.get("password") as string | null) ?? "";
  if (password.length < 10) return { error: "Password must be at least 10 characters" };
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error && /session/i.test(error.message)) {
    return { error: "Your reset link has expired or was already used." };
  }
  if (error) {
    console.error("[ResetPassword Auth Error]:", error.name, error.message);
    if (
      error.name === "AuthRetryableFetchError" ||
      (typeof error.message === "string" && error.message.toLowerCase().includes("fetch failed"))
    ) {
      return {
        error: "Authentication service is temporarily unreachable. Please check your internet connection and try again.",
      };
    }
    return { error: error.message };
  }
  redirect("/dashboard");
}
