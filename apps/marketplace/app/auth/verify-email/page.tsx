import Link from "next/link";
import { MailCheck, MailWarning } from "lucide-react";
import { ResendVerificationForm } from "./resend-form";

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const hasError = params["error"] === "verification_failed";
  const Icon = hasError ? MailWarning : MailCheck;

  return (
    <div className="surface-card p-6 text-center shadow-soft sm:p-8">
      <span
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ring-8 ${hasError ? "bg-red-50 text-red-600 ring-red-50/60" : "bg-brand-50 text-brand-600 ring-brand-50/60"}`}
      >
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="type-h2 mt-5">{hasError ? "That link didn't work" : "Check your email"}</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm text-stone-600">
        {hasError
          ? "The link has expired or was already used. Send yourself a new one below."
          : "We sent you a link to confirm your account. Open it on this device to finish signing up. Check spam if it isn't there."}
      </p>

      <div className="mt-6 border-t border-stone-100 pt-6">
        <ResendVerificationForm />
      </div>

      <p className="mt-6 text-sm text-stone-600">
        Already confirmed?{" "}
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
