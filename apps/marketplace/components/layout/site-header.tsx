import { Suspense } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { BrandLogo } from "@stone/ui";
import { getCurrentUser } from "@/lib/auth";
import { getPortalUrl } from "@stone/utils";
import { HeaderSearch } from "@/components/search/header-search";
import { MobileIndiaMartHeader } from "./mobile-indiamart-header";
import { BuyerNavMenu } from "./buyer-nav-menu";
import { NavbarGetPriceButton } from "./navbar-get-price-button";
import { CategoriesMegaMenu } from "./categories-megamenu";

const QUICK_LINKS = [
  { href: "/products?category=marble", label: "Marble" },
  { href: "/products?category=granite", label: "Granite" },
  { href: "/products?category=sandstone", label: "Sandstone" },
  { href: "/products?category=limestone", label: "Limestone" },
  { href: "/products?category=slate", label: "Slate" },
  { href: "/products?category=onyx", label: "Onyx" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();
  const isLoggedIn = !!user;
  const userName =
    (user?.user_metadata?.full_name as string) || (user?.user_metadata?.name as string) || null;

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white print:hidden">
      {/* Phones and tablets */}
      <div className="lg:hidden">
        <MobileIndiaMartHeader isLoggedIn={isLoggedIn} userEmail={user?.email ?? null} userName={userName} />
      </div>

      {/* Desktop: logo, search, account */}
      <div className="hidden lg:block">
        <div className="container-wide flex h-[72px] items-center gap-6">
          <Link href="/" className="shrink-0" aria-label="StonesDekho home">
            <BrandLogo markSize={36} textClassName="text-[22px]" />
          </Link>

          <div className="max-w-2xl flex-1">
            <Suspense fallback={<div className="h-11 rounded-lg border border-stone-300" />}>
              <HeaderSearch />
            </Suspense>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            <Link
              href="/buyer/favourites"
              className="hidden h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-stone-800 hover:bg-stone-100 xl:flex"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              Saved
            </Link>
            <BuyerNavMenu isLoggedIn={isLoggedIn} userEmail={user?.email ?? null} userName={userName} />
            <div className="ml-2">
              <NavbarGetPriceButton />
            </div>
          </div>
        </div>

        {/* Category strip */}
        <nav aria-label="Browse" className="border-t border-stone-200">
          <div className="container-wide flex h-11 items-center gap-6 text-sm">
            <CategoriesMegaMenu />
            <span className="h-5 w-px bg-stone-200" aria-hidden="true" />
            {QUICK_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="font-medium text-stone-700 hover:text-brand-700">
                {link.label}
              </Link>
            ))}
            <span className="h-5 w-px bg-stone-200" aria-hidden="true" />
            <Link href="/suppliers" className="font-medium text-stone-700 hover:text-brand-700">
              Suppliers
            </Link>
            <Link href="/request-quote" className="font-medium text-stone-700 hover:text-brand-700">
              Get quotes
            </Link>
            <a
              href={getPortalUrl("seller", "/register")}
              className="ml-auto font-semibold text-brand-700 hover:underline"
            >
              Sell on StonesDekho
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
