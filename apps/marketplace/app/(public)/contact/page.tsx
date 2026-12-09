import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { ContactForm } from "./contact-form";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact StonesDekho for help with buying, your account, or listing as a supplier.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "Contact StonesDekho",
    description:
      "Get in touch with the StonesDekho team for support, platform inquiries, or supplier onboarding assistance.",
    url: "/contact",
    type: "website",
  },
};

export default function ContactPage() {
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": "https://www.stonesdekho.com/#localbusiness",
    name: "StonesDekho",
    url: "https://www.stonesdekho.com/contact",
    email: "trade@stonesdekho.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "RIICO Industrial Area, Stone Park",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302022",
      addressCountry: "IN",
    },
    parentOrganization: { "@id": "https://www.stonesdekho.com/#organization" },
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <PageHero
        narrow
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Contact us" }]}
        eyebrow="Contact"
        title="Contact us"
        description="Help with buying, your account or listing as a supplier."
        curveClassName="text-stone-50"
      />
      <div className="container-narrow space-y-8 pb-16 pt-2 sm:pb-20">

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="surface-card p-6 sm:p-8 space-y-6">
            <h2 className="text-lg font-bold text-stone-900">Headquarters</h2>
            <div className="space-y-3 text-sm text-stone-600">
              <p className="font-semibold text-stone-900">StonesDekho Platform Operations</p>
              <p>RIICO Industrial Area, Stone Park</p>
              <p>Jaipur, Rajasthan — 302022, India</p>
              <p className="pt-2">
                Email:{" "}
                <span className="font-medium text-brand-700">trade@stonesdekho.com</span>
              </p>
              <p>
                Support:{" "}
                <span className="font-medium text-brand-700">support@stonesdekho.com</span>
              </p>
            </div>
          </div>

          <ContactForm />
        </div>
      </div>
    </div>
  );
}
