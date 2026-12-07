import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumb } from "@stone/ui";
import { HERO_IMAGES } from "@/lib/images";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "StonesDekho is an online marketplace for natural stone. Buyers find marble, granite, sandstone and more, and deal directly with Indian suppliers.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "About StonesDekho",
    description: "An online marketplace for natural stone from Indian quarries, processors and traders.",
    url: "/about",
    type: "website",
  },
};

const STONE_TYPES = ["Marble", "Granite", "Sandstone", "Limestone", "Quartzite", "Slate", "Travertine", "Onyx"];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <div className="container-narrow py-8 sm:py-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About us" }]} />
        <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">About StonesDekho</h1>
        <p className="mt-2 text-sm text-stone-600 sm:text-base">
          An online marketplace for natural stone, built in India.
        </p>

        <div className="relative mt-6 aspect-[16/7] w-full overflow-hidden rounded-lg bg-stone-200">
          <Image
            src={HERO_IMAGES.showroom}
            alt="Natural stone slabs on display"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 768px"
            className="object-cover"
            unoptimized
          />
        </div>

        <div className="mt-8 space-y-5 text-sm leading-relaxed text-stone-700 sm:text-base">
          <p>
            India is one of the world&apos;s biggest producers of natural stone. Marble from Makrana and
            Rajsamand, granite from Andhra Pradesh and Karnataka, sandstone from Dholpur and Kota stone are used
            in homes and projects across the country and abroad.
          </p>
          <p>
            Buying this stone still mostly happens over phone calls and personal contacts. It is hard for a
            buyer to know who supplies what, what a fair price is, and whom to trust.
          </p>
          <p>
            StonesDekho puts suppliers, their products and their prices in one place. Buyers can search, compare
            and ask several suppliers for a quote. Suppliers get enquiries from buyers they would not have reached
            otherwise.
          </p>

          <h2 className="pt-3 text-xl font-semibold text-stone-900">What the Verified badge means</h2>
          <p>
            A supplier with the Verified badge has sent us their GST registration and business documents, and we
            have checked them. The badge does not guarantee quality, so always check samples or photos of the
            actual lot before you order.
          </p>

          <h2 className="pt-3 text-xl font-semibold text-stone-900">Stones on StonesDekho</h2>
          <ul className="flex flex-wrap gap-2">
            {STONE_TYPES.map((stone) => (
              <li key={stone}>
                <Link
                  href={`/products?q=${encodeURIComponent(stone)}`}
                  className="inline-flex rounded-full border border-stone-200 px-3 py-1 text-sm text-stone-700 hover:border-brand-400 hover:text-brand-700"
                >
                  {stone}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap gap-3 border-t border-stone-200 pt-6">
          <Link
            href="/how-it-works"
            className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            How it works
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-11 items-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
