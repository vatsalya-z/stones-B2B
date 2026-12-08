"use client";

import { BrandLogo, PasswordInput } from "@stone/ui";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { sanitizeNextPath } from "@stone/validation";
import { getMarketplaceBaseUrl } from "@/lib/marketplace-url";

const marketplaceUrl = getMarketplaceBaseUrl();

function SellerRegisterForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const safeNext = rawNext ? sanitizeNextPath(rawNext, "/seller/dashboard") : "/seller/dashboard";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function resend() {
    setResendState("sending");
    try {
      const res = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setResendState(res.ok ? "sent" : "error");
    } catch {
      setResendState("error");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setIsPending(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          accountType: "seller",
          next: safeNext,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        setError(json.error || "Failed to create seller account. Please check your details.");
        setIsPending(false);
      } else if (json.redirectTo && !json.requiresEmailVerification) {
        window.location.href = json.redirectTo;
      } else {
        setSuccessMsg(
          json.message ||
            "We sent a confirmation link to your email. Open it to activate your account, then sign in.",
        );
        setIsPending(false);
      }
    } catch {
      setError("An unexpected network error occurred. Please check connection and try again.");
      setIsPending(false);
    }
  }

  return (
    <div className="surface-card shadow-soft">
      <div className="p-6 sm:p-8">
        {/* Portal Identification Header */}
        <div className="text-center mb-6">
          <div className="mb-5 flex justify-center">
            <BrandLogo markSize={40} textClassName="text-2xl" subtitle="Seller portal" className="text-left" />
          </div>
          <h1 className="type-h2">Create a seller account</h1>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">List your stone and get enquiries from buyers.</p>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="mb-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-emerald-800">
              <span>Account created</span>
            </div>
            <p className="leading-relaxed">{successMsg}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/login?next=${encodeURIComponent(safeNext)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors"
              >
                <span>Sign in</span>
                <span>→</span>
              </Link>
              <button
                type="button"
                onClick={resend}
                disabled={resendState === "sending" || resendState === "sent"}
                className="text-sm font-semibold text-emerald-800 underline-offset-2 hover:underline disabled:no-underline disabled:opacity-70"
              >
                {resendState === "sending"
                  ? "Sending…"
                  : resendState === "sent"
                    ? "Link sent again"
                    : resendState === "error"
                      ? "Couldn't send — try again"
                      : "Resend email"}
              </button>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-start gap-2.5">
            <div className="leading-relaxed">{error}</div>
          </div>
        )}

        {!successMsg && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="fullName"
                className="label-base"
              >
                Your name <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="input-base"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="label-base"
              >
                Email <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input-base"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="label-base"
              >
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <PasswordInput
                  id="password"
                  name="password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="input-base font-mono"
                />
              </div>
              <p className="hint-base">
                At least 10 characters with uppercase, lowercase, and a number.
              </p>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="btn-primary btn-lg w-full"
            >
              {isPending ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Creating account…</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <span>→</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Existing account sign-in prompt */}
        <div className="mt-6 pt-5 border-t border-stone-200/80 text-center">
          <p className="mb-3 text-sm text-stone-600">
            Already have an account?
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(safeNext)}`}
            className="btn-secondary w-full"
          >
            <span>Sign in</span>
            <span>→</span>
          </Link>
        </div>
      </div>

      {/* Return to Marketplace link */}
      <div className="bg-stone-50 px-8 py-3.5 border-t border-stone-200/80 text-center">
        <a
          href={marketplaceUrl}
          className="inline-flex items-center gap-1 text-sm text-stone-500 transition-colors hover:text-stone-800"
        >
          <span>←</span> Back to stonesdekho.com
        </a>
      </div>
    </div>
  );
}

export default function SellerRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-card shadow-soft p-6 sm:p-8 animate-pulse w-full max-w-md mx-auto">
          <div className="h-6 w-48 rounded bg-stone-200 mb-6 mx-auto" />
          <div className="space-y-4">
            <div className="h-10 rounded bg-stone-100" />
            <div className="h-10 rounded bg-stone-100" />
            <div className="h-10 rounded bg-stone-200" />
          </div>
        </div>
      }
    >
      <SellerRegisterForm />
    </Suspense>
  );
}
