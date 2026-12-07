"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { resetPassword } from "@/features/auth/actions";

/**
 * "Choose a new password" form.
 *
 * Users arrive here from /auth/reset-password, which has already exchanged the
 * emailed recovery code for a session, so the server action can update the
 * password for the signed-in user.
 */
export default function ResetPasswordPage() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await resetPassword(data);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8 text-stone-900">
      <h1 className="text-xl font-semibold mb-6">Choose a new password</h1>

      {error && (
        <div role="alert" className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}{" "}
          <Link href="/forgot-password" className="font-semibold underline">
            Request a new link
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-stone-700 mb-1">
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={10}
            required
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-500 focus:outline-none focus:ring-1 focus:ring-stone-500"
          />
          <p className="mt-1 text-xs text-stone-500">At least 10 characters with uppercase, lowercase and a number.</p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? "Saving…" : "Save new password"}
        </button>
      </form>
    </div>
  );
}
