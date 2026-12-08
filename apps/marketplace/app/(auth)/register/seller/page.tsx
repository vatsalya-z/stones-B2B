"use client";

import { PasswordInput } from "@stone/ui";
import { useState, useTransition } from "react";
import Link from "next/link";
import { signUp } from "@/features/auth/actions";
import { ShieldCheck, ArrowRight, Building2, User, Mail, Lock } from "lucide-react";

export default function RegisterSellerPage() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await signUp({
        fullName: data.get("fullName") as string,
        email: data.get("email") as string,
        password: data.get("password") as string,
        accountType: "seller",
      });
      if (result?.error) {
        setError(result.error);
      } else if (result?.redirectTo) {
        window.location.href = result.redirectTo;
      }
    });
  }

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-stone-900/5 border border-stone-200/90 p-6 sm:p-8">
      <div className="mb-6 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-800 border border-brand-200/80 mb-1">
          <Building2 className="h-3.5 w-3.5 text-brand-700" />
          <span>For suppliers</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">Create a supplier account</h1>
        <p className="text-xs sm:text-sm text-stone-600">
          List your stone products and connect directly with verified architects and builders nationwide.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs sm:text-sm text-red-700 font-semibold flex items-start gap-2">
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="fullName" className="label-base">
            Owner / Contact Person Name <span className="text-brand-600">*</span>
          </label>
          <div className="relative">
            <User className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              className="input-base pl-9"
              placeholder="Your name"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="label-base">
            Business Email <span className="text-brand-600">*</span>
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="input-base pl-9"
              placeholder="sales@yourcompany.com"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="label-base">
            Password <span className="text-brand-600">*</span>
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              required
              className="input-base pl-9"
              placeholder="At least 10 characters"
            />
          </div>
          <p className="mt-1.5 text-2xs text-stone-500 font-medium">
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
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Creating account…</span>
            </>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-4 rounded-xl sm:rounded-2xl bg-brand-50/80 border border-brand-200/80 p-3 sm:p-3.5 text-xs text-brand-900 leading-relaxed flex items-start gap-2.5">
        <ShieldCheck className="h-4 w-4 text-brand-700 shrink-0 mt-0.5" />
        <div>
          <strong className="block font-bold">Next: get verified</strong>
          Complete your company profile and upload your GST documents from the seller portal.
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-stone-100 space-y-2 text-center text-xs text-stone-500">
        <p>
          Buying stone instead?{" "}
          <Link href="/register/buyer" className="font-bold text-brand-800 hover:underline">
            Create a Buyer Account
          </Link>
        </p>
        <p>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-stone-900 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
