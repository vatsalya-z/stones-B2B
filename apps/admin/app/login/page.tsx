"use client";

import { BrandLogo, PasswordInput } from "@stone/ui";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { sanitizeNextPath } from "@stone/validation";
import { getMarketplaceBaseUrl } from "@/lib/marketplace-url";

const marketplaceUrl = getMarketplaceBaseUrl();

function AdminLoginForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const safeNext = rawNext ? sanitizeNextPath(rawNext, "/admin/dashboard") : "/admin/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          next: safeNext,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        setError(json.error || "Wrong email or password.");
        setIsPending(false);
      } else if (json.redirectTo) {
        window.location.href = json.redirectTo;
      }
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setIsPending(false);
    }
  }

  return (
    <div className="rise">
      <div className="mb-8 flex justify-center">
        <BrandLogo markSize={40} textClassName="text-2xl" subtitle="Admin console" className="text-left" />
      </div>

      <div className="surface-card p-6 shadow-soft sm:p-8">
        <h1 className="type-h2">Admin sign in</h1>
        <p className="mt-1.5 text-sm text-stone-600">For StonesDekho team members only.</p>

        {error ? (
          <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="label-base">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className="input-base"
              placeholder="you@stonesdekho.com"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-semibold text-stone-800">
                Password
              </label>
              <Link href="/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="input-base"
            />
          </div>

          <button type="submit" disabled={isPending} className="btn-primary btn-lg w-full">
            {isPending ? (
              <>
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">Admin accounts are created by the StonesDekho team.</p>
      </div>

      <p className="mt-6 text-center">
        <a href={marketplaceUrl} className="text-sm text-stone-500 transition-colors hover:text-stone-800">
          ← Back to stonesdekho.com
        </a>
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="surface-card h-96 animate-pulse" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
