import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bed,
  Building2,
  ShoppingBag,
  Home,
} from "lucide-react";

interface ProjectApplicationItem {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const APPLICATIONS: ProjectApplicationItem[] = [
  {
    id: "hotels-resorts",
    title: "Hotels & Resorts",
    description: "Premium stone for luxury spaces",
    imageSrc: "/images/applications/hospitality-hotels.jpg",
    href: "/products?usage=hospitality",
    icon: Bed,
  },
  {
    id: "office-buildings",
    title: "Office Buildings",
    description: "Durable & elegant stone solutions",
    imageSrc: "/images/applications/commercial-buildings.jpg",
    href: "/products?usage=commercial",
    icon: Building2,
  },
  {
    id: "shopping-malls",
    title: "Shopping Malls",
    description: "High-traffic, long-lasting stone",
    imageSrc: "/images/applications/public-spaces-infra.jpg",
    href: "/products?usage=public-spaces",
    icon: ShoppingBag,
  },
  {
    id: "villas-residential",
    title: "Villas & Residential",
    description: "Natural stone for timeless homes",
    imageSrc: "/images/applications/residential-projects.jpg",
    href: "/products?usage=residential",
    icon: Home,
  },
];

export function ProjectApplicationGrid() {
  return (
    <section className="border-t border-stone-200 bg-stone-50 py-12 sm:py-16">
      <div className="container-wide">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 pb-5 sm:pb-6">
          <h2 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-[28px]">
            Popular Project Applications
          </h2>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors group shrink-0"
          >
            <span>View All Projects</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 4 Cards Grid (2 cols mobile, 4 cols desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {APPLICATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className="group flex flex-col rounded-lg border border-stone-200 bg-white overflow-hidden hover:shadow-card-hover transition-shadow"
              >
                {/* Image Frame */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-900">
                  <Image
                    src={item.imageSrc}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>

                {/* Bottom Information Panel */}
                <div className="p-2.5 sm:p-4 flex items-center justify-between gap-2 sm:gap-3 bg-white">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-stone-50 text-brand-600 shrink-0 border border-stone-200/80 transition-colors group-hover:bg-brand-50">
                      <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2]" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="text-sm font-semibold text-stone-900 sm:text-base group-hover:text-brand-600 transition-colors truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-stone-500 truncate hidden min-[360px]:block">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Circular Arrow Button (Desktop/Tablet) */}
                  <div className="hidden sm:flex h-7 w-7 items-center justify-center rounded-full border border-stone-200 text-stone-400 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-all duration-300 shrink-0">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
