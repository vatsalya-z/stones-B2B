import Link from "next/link";
import { ShoppingBag, Store } from "lucide-react";
import { sanitizeNextPath } from "@stone/validation";

interface RegisterPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const { next } = await searchParams;
  const safeNext = next ? sanitizeNextPath(next, "/dashboard") : null;
  const nextQuery = safeNext ? `?next=${encodeURIComponent(safeNext)}` : "";

  return (
    <div className="surface-card p-6 shadow-soft sm:p-8">
      <h1 className="mb-1.5 text-2xl font-extrabold tracking-tight text-stone-900">Create your account</h1>
      <p className="mb-8 text-sm text-stone-600">Are you buying stone or selling it?</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href={`/register/buyer${nextQuery}`}
          className="group surface-card hover-lift flex flex-col gap-2 p-5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="mt-2 text-lg font-bold text-stone-900">I&apos;m buying</span>
          <span className="text-sm text-stone-600">Find stone and get quotes.</span>
        </Link>

        <Link
          href={`/register/seller${nextQuery}`}
          className="group surface-card hover-lift flex flex-col gap-2 p-5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand-100 text-sand-700 transition-colors group-hover:bg-sand-500 group-hover:text-white">
            <Store className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="mt-2 text-lg font-bold text-stone-900">I&apos;m selling</span>
          <span className="text-sm text-stone-600">List stone and reply to buyers.</span>
        </Link>
      </div>

      <p className="mt-6 text-center text-sm text-stone-600">
        Already have an account?{" "}
        <Link href={`/login${nextQuery}`} className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
