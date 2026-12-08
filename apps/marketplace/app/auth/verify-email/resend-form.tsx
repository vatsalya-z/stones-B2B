"use client";

import { useActionState } from "react";
import { resendVerificationEmail } from "@/features/auth/actions";

export function ResendVerificationForm() {
  const [state, action, pending] = useActionState(resendVerificationEmail, {});

  if (state.ok) {
    return (
      <p role="status" className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800">
        If that email has an account waiting for confirmation, a new link is on its way.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3 text-left">
      <label htmlFor="resend-email" className="label-base">
        Send the link again
      </label>
      <div className="flex gap-2">
        <input id="resend-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" className="input-base flex-1" required />
        <button type="submit" disabled={pending} className="btn-secondary shrink-0">
          {pending ? "Sending…" : "Resend"}
        </button>
      </div>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
    </form>
  );
}
