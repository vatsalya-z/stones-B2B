"use client";

import { PasswordInput } from "@stone/ui";
import { Suspense, useState, useTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { sanitizeNextPath } from "@stone/validation";
import { signUp } from "@/features/auth/actions";

function RegisterBuyerForm() {
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const safeNext = rawNext ? sanitizeNextPath(rawNext, "/dashboard") : null;
  const nextQuery = safeNext ? `?next=${encodeURIComponent(safeNext)}` : "";

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await signUp(
        {
          fullName: data.get("fullName") as string,
          email: data.get("email") as string,
          password: data.get("password") as string,
          accountType: "buyer",
        },
        safeNext,
      );
      if (result?.error) {
        setError(result.error);
      } else if (result?.redirectTo) {
        window.location.href = result.redirectTo;
      }
    });
  }

  return (
    <div className="surface-card p-6 shadow-soft sm:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">Create a buyer account</h1>
        <p className="text-sm text-stone-500 mt-1">Find stone and get quotes from suppliers.</p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="fullName" className="label-base">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            className="input-base"
            placeholder="Your name"
          />
        </div>

        <div>
          <label htmlFor="email" className="label-base">
            Work email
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

        <div>
          <label htmlFor="password" className="label-base">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            required
            className="input-base"
            placeholder="At least 10 characters"
          />
          <p className="mt-1 text-xs text-stone-400">At least 10 characters with uppercase, lowercase, and a number.</p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-primary btn-lg w-full"
        >
          {isPending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-stone-600">
        Want to sell instead?{" "}
        <Link href={`/register/seller${nextQuery}`} className="font-semibold text-brand-700 hover:underline">
          Create a supplier account
        </Link>
      </p>
      <p className="mt-2 text-center text-sm text-stone-500">
        Already have an account?{" "}
        <Link href={`/login${nextQuery}`} className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterBuyerPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-card animate-pulse p-6 sm:p-8">
          <div className="h-6 w-48 rounded bg-stone-200 mb-6" />
          <div className="space-y-4">
            <div className="h-10 rounded bg-stone-100" />
            <div className="h-10 rounded bg-stone-100" />
            <div className="h-10 rounded bg-stone-100" />
            <div className="h-10 rounded bg-stone-200" />
          </div>
        </div>
      }
    >
      <RegisterBuyerForm />
    </Suspense>
  );
}
