import Link from "next/link";
import { BrandLogo } from "@stone/ui";
import { getPortalUrl, BRAND_COPY } from "@stone/utils";
import { MAIN_STONE_CATEGORIES, STONE_HUBS_INDIA } from "@/lib/stone-catalogue";
import { FacetLines } from "@/components/brand/decor";

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-sand-300">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a href={link.href} className="text-sm text-brand-100/70 transition-colors hover:text-white">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="text-sm text-brand-100/70 transition-colors hover:text-white">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Phones: each column folds away so the footer stays short. */
function FooterAccordion({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <details className="group border-b border-white/10">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[15px] font-semibold text-white [&::-webkit-details-marker]:hidden">
        {title}
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/5 text-sand-300 transition-transform duration-300 group-open:rotate-45"
          aria-hidden="true"
        >
          +
        </span>
      </summary>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-3 pb-5">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a href={link.href} className="text-sm text-brand-100/75 hover:text-white">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="text-sm text-brand-100/75 hover:text-white">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </details>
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
    { label: "My account", href: "/buyer" },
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
    <footer className="relative isolate overflow-hidden bg-brand-900 text-brand-100 print:hidden">
      <FacetLines className="-z-10 text-white/[0.04]" />
      <div className="absolute -right-32 top-10 -z-10 h-80 w-80 rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true" />
      <div className="container-wide grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] lg:gap-10 lg:py-16">
        <div className="max-w-sm">
          <Link href="/" aria-label="StonesDekho home" className="inline-flex">
            <BrandLogo inverted markSize={38} subtitle={BRAND_COPY.tagline} />
          </Link>
          <p className="mt-5 text-sm leading-relaxed text-brand-100/70">{BRAND_COPY.description}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-sand-300">{BRAND_COPY.motto}</p>
          <a
            href="mailto:trade@stonesdekho.com"
            className="mt-5 inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-sand-300 transition-colors hover:border-sand-300 hover:text-sand-200"
          >
            trade@stonesdekho.com
          </a>
        </div>
        <div className="border-t border-white/10 lg:hidden">
          <FooterAccordion title="Stones" links={stones} />
          <FooterAccordion title="Stone hubs" links={hubs} />
          <FooterAccordion title="For buyers" links={buyers} />
          <FooterAccordion title="For suppliers" links={suppliers} />
          <FooterAccordion title="Company" links={company} />
        </div>
        <div className="hidden lg:contents">
          <FooterColumn title="Stones" links={stones} />
          <FooterColumn title="Stone hubs" links={hubs} />
          <FooterColumn title="For buyers" links={buyers} />
          <div className="space-y-8">
            <FooterColumn title="For suppliers" links={suppliers} />
            <FooterColumn title="Company" links={company} />
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-wide flex flex-col gap-2 py-5 text-sm text-brand-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} StonesDekho · Made in India</p>
          <p className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
