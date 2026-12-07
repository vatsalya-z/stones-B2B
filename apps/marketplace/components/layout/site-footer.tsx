import Link from "next/link";
import { BrandLogo } from "@stone/ui";
import { getPortalUrl } from "@stone/utils";
import { MAIN_STONE_CATEGORIES, STONE_HUBS_INDIA } from "@/lib/stone-catalogue";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a href={link.href} className="text-sm text-stone-400 hover:text-white">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="text-sm text-stone-400 hover:text-white">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  const stones: FooterLink[] = MAIN_STONE_CATEGORIES.slice(0, 8).map((c) => ({
    label: c.name,
    href: `/products?category=${c.slug}`,
  }));
  const hubs: FooterLink[] = STONE_HUBS_INDIA.slice(0, 8).map((h) => ({
    label: `Stone in ${h.name}`,
    href: `/products?location=${encodeURIComponent(h.name)}`,
  }));
  const buyers: FooterLink[] = [
    { label: "All products", href: "/products" },
    { label: "Suppliers", href: "/suppliers" },
    { label: "Post a requirement", href: "/request-quote" },
    { label: "How it works", href: "/how-it-works" },
    { label: "My account", href: "/dashboard" },
  ];
  const suppliers: FooterLink[] = [
    { label: "Register as a supplier", href: getPortalUrl("seller", "/register"), external: true },
    { label: "Supplier login", href: getPortalUrl("seller", "/login"), external: true },
  ];
  const company: FooterLink[] = [
    { label: "About us", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy policy", href: "/privacy" },
    { label: "Terms of use", href: "/terms" },
  ];

  return (
    <footer className="bg-stone-900 text-stone-300 print:hidden">
      <div className="container-wide grid gap-10 py-12 sm:py-14 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
        <div className="max-w-sm">
          <Link href="/" aria-label="StonesDekho home" className="inline-flex">
            <BrandLogo inverted markSize={34} />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            StonesDekho is a marketplace for natural stone. Buyers find marble, granite, sandstone and more,
            and deal directly with Indian quarries, processors and exporters.
          </p>
          <p className="mt-4 text-sm">
            <a href="mailto:trade@stonesdekho.com" className="text-sand-300 hover:text-sand-200">
              trade@stonesdekho.com
            </a>
          </p>
        </div>
        <FooterColumn title="Stones" links={stones} />
        <FooterColumn title="Stone hubs" links={hubs} />
        <FooterColumn title="For buyers" links={buyers} />
        <div className="space-y-8">
          <FooterColumn title="For suppliers" links={suppliers} />
          <FooterColumn title="Company" links={company} />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-wide flex flex-col gap-2 py-5 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} StonesDekho. All rights reserved.</p>
          <p>Made in India</p>
        </div>
      </div>
    </footer>
  );
}
