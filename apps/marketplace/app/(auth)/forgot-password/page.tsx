"use client";

import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { forgotPassword } from "@/features/auth/actions";

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const linkExpired = searchParams.get("error") === "expired";

  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(
    linkExpired ? "That reset link is invalid or has expired. Request a new one below." : null,
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await forgotPassword(data);
      if (result?.error) {
        setError(result.error);
      } else {
        setSent(true);
      }
    });
  }

  if (sent) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8 text-center text-stone-900">
        <h1 className="mb-1.5 text-2xl font-extrabold tracking-tight text-stone-900">Check your inbox</h1>
        <p className="mb-6 text-sm text-stone-600">
          If an account exists for that email address, we&apos;ve sent a password reset link. It expires in 1 hour.
        </p>
        <Link href="/login" className="text-sm font-semibold text-brand-700 hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="surface-card p-6 text-stone-900 shadow-soft sm:p-8">
      <h1 className="mb-1.5 text-2xl font-extrabold tracking-tight text-stone-900">Reset your password</h1>
      <p className="mb-6 text-sm text-stone-600">
        Enter the email address linked to your account and we&apos;ll send you a reset link.
      </p>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="label-base">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="input-base"
            placeholder="you@company.com"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-primary btn-lg w-full"
        >
          {isPending ? "Sending…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div className="bg-white rounded-2xl border border-stone-200 p-8 h-64 animate-pulse" />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
