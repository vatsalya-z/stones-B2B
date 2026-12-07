"use client";

import { PasswordInput } from "@stone/ui";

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
    <div className="surface-card p-6 text-stone-900 shadow-soft sm:p-8">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-stone-900">Choose a new password</h1>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}{" "}
          <Link href="/forgot-password" className="font-semibold underline">
            Request a new link
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="password" className="label-base">
            New password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            minLength={10}
            required
            className="input-base"
          />
          <p className="mt-1 text-xs text-stone-500">At least 10 characters with uppercase, lowercase and a number.</p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-primary btn-lg w-full"
        >
          {isPending ? "Saving…" : "Save new password"}
        </button>
      </form>
    </div>
  );
}
