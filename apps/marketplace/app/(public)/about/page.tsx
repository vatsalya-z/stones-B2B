import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal } from "@/components/motion/reveal";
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
      <PageHero
        narrow
        breadcrumb={[{ label: "Home", href: "/" }, { label: "About us" }]}
        eyebrow="About"
        title="About StonesDekho"
        description="An online marketplace for natural stone, built in India."
      />
      <div className="container-narrow pb-16 pt-4 sm:pb-20">
        <Reveal className="relative aspect-[16/7] w-full overflow-hidden rounded-4xl bg-stone-200">
          <Image
            src={HERO_IMAGES.showroom}
            alt="Natural stone slabs on display"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 768px"
            className="object-cover"
            unoptimized
          />
        </Reveal>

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

          <h2 className="type-h2 pt-6 !text-2xl">What the Verified badge means</h2>
          <p>
            A supplier with the Verified badge has sent us their GST registration and business documents, and we
            have checked them. The badge does not guarantee quality, so always check samples or photos of the
            actual lot before you order.
          </p>

          <h2 className="type-h2 pt-6 !text-2xl">Stones on StonesDekho</h2>
          <ul className="flex flex-wrap gap-2">
            {STONE_TYPES.map((stone) => (
              <li key={stone}>
                <Link
                  href={`/products?q=${encodeURIComponent(stone)}`}
                  className="inline-flex rounded-full border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-brand-600 hover:bg-brand-50 hover:text-brand-800"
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
            className="btn-primary"
          >
            How it works
          </Link>
          <Link
            href="/contact"
            className="btn-secondary"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
