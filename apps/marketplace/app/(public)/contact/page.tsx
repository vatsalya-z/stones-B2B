import type { Metadata } from "next";
import { Breadcrumb } from "@stone/ui";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact Us — Trade Desk",
  description:
    "Get in touch with the StonesDekho trade desk in Jaipur, Rajasthan for bulk sourcing support, platform inquiries, or supplier onboarding assistance.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Us — StonesDekho Trade Desk",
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
    "@id": "https://stonesdekho.com/#localbusiness",
    name: "StonesDekho",
    url: "https://stonesdekho.com/contact",
    email: "trade@stonesdekho.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "RIICO Industrial Area, Stone Park",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302022",
      addressCountry: "IN",
    },
    parentOrganization: { "@id": "https://stonesdekho.com/#organization" },
  };

  return (
    <div className="section-pad bg-stone-50 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <div className="container-narrow space-y-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Contact Us" },
          ]}
        />
        <header>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
            Contact Our Trade Desk
          </h1>
          <p className="mt-2 text-sm sm:text-base text-stone-600">
            Assisting architects, builders, and stone exporters with enterprise sourcing.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-6">
            <h2 className="text-lg font-bold text-stone-900">Headquarters</h2>
            <div className="space-y-3 text-sm text-stone-600">
              <p className="font-semibold text-stone-900">StonesDekho Platform Operations</p>
              <p>RIICO Industrial Area, Stone Park</p>
              <p>Jaipur, Rajasthan — 302022, India</p>
              <p className="pt-2">
                Email:{" "}
                <span className="text-amber-600 font-medium">trade@stonesdekho.com</span>
              </p>
              <p>
                Support:{" "}
                <span className="text-amber-600 font-medium">support@stonesdekho.com</span>
              </p>
            </div>
          </div>

          <ContactForm />
        </div>
      </div>
    </div>
  );
}
