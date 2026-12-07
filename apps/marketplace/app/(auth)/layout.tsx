import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@stone/ui";
import { FacetDot, VeinLines } from "@/components/brand/decor";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const POINTS = ["Search stone from Indian suppliers", "Post one requirement, get many quotes", "Deal with the supplier directly"];

/** Split screen on desktop: brand panel on the left, form on the right. Form only on phones. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-stone-50 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative isolate hidden overflow-hidden bg-brand-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Image
          src="/images/hero/stone-quarry-hero.jpg"
          alt=""
          fill
          sizes="50vw"
          className="-z-20 object-cover opacity-25 mix-blend-luminosity"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-800 via-brand-800/90 to-brand-950/95" aria-hidden="true" />
        <VeinLines className="-z-10 text-white/[0.08]" />

        <Link href="/" aria-label="StonesDekho home" className="inline-flex">
          <BrandLogo inverted markSize={40} textClassName="text-2xl" />
        </Link>

        <div className="max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Natural stone, <span className="text-sand-300">direct</span> from India&apos;s quarries
          </h2>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-brand-50">
                <FacetDot className="text-sand-300" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-brand-100/60">© StonesDekho</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="rise w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <Link href="/" className="inline-flex" aria-label="StonesDekho home">
              <BrandLogo markSize={40} textClassName="text-2xl" />
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
