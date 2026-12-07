import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@stone/ui";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md">
        {/* Brand mark */}
        <div className="mb-6 sm:mb-8 text-center">
          <Link href="/" className="inline-flex" aria-label="StonesDekho home">
            <BrandLogo markSize={40} textClassName="text-2xl" subtitle="Natural stone marketplace" className="text-left" />
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}

