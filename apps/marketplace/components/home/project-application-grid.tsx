import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow } from "@/components/brand/decor";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";

const APPLICATIONS = [
  { title: "Hotels & resorts", imageSrc: "/images/applications/hospitality-hotels.jpg", href: "/products?usage=hospitality" },
  { title: "Offices", imageSrc: "/images/applications/commercial-buildings.jpg", href: "/products?usage=commercial" },
  { title: "Malls & public spaces", imageSrc: "/images/applications/public-spaces-infra.jpg", href: "/products?usage=public-spaces" },
  { title: "Homes & villas", imageSrc: "/images/applications/residential-projects.jpg", href: "/products?usage=residential" },
];

export function ProjectApplicationGrid() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-wide">
        <Reveal className="mb-8 sm:mb-10">
          <Eyebrow>By project</Eyebrow>
          <h2 className="type-h2 mt-2">Stone for every kind of space</h2>
        </Reveal>

        <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {APPLICATIONS.map((item, i) => (
            <StaggerItem key={item.href}>
              <Link
                href={item.href}
                className={`group relative block overflow-hidden rounded-3xl bg-stone-900 ${
                  i % 2 === 0 ? "aspect-[4/5]" : "aspect-[4/5] lg:mt-10"
                }`}
              >
                <Image
                  src={item.imageSrc}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover opacity-90 transition-transform duration-700 ease-out-soft group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
                  <span className="text-base font-bold text-white sm:text-lg">{item.title}</span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 group-hover:rotate-45 group-hover:border-sand-300 group-hover:bg-sand-300 group-hover:text-brand-900">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
