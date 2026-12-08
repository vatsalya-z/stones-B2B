import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { getPortalUrl } from "@stone/utils";
import { DEFAULT_OG_IMAGE } from "@/lib/seo-defaults";

export const metadata: Metadata = {
  title: "How StonesDekho Works – Buying Natural Stone from Indian Suppliers",
  description:
    "How to find marble, granite, sandstone and other natural stone on StonesDekho, post a requirement, compare supplier quotes and deal directly.",
  alternates: {
    canonical: "/how-it-works",
  },
  openGraph: {
    images: [DEFAULT_OG_IMAGE],
    title: "How StonesDekho Works",
    description: "Find stone, post a requirement, compare quotes and deal directly with Indian suppliers.",
    url: "/how-it-works",
    type: "website",
  },
};

const BUYER_STEPS = [
  {
    title: "Find the stone",
    text: "Search products by stone, colour, finish, thickness or city, or open a supplier's profile to see everything they list.",
  },
  {
    title: "Ask for a price",
    text: "Send an enquiry from a product page, or post one requirement and let several suppliers quote on it.",
  },
  {
    title: "Compare quotes",
    text: "Quotes come to your buyer dashboard. Ask questions in chat, request samples or photos of the actual lot.",
  },
  {
    title: "Deal with the supplier",
    text: "Agree the final price, payment and delivery terms with the supplier you choose.",
  },
];

const SELLER_STEPS = [
  {
    title: "Create your profile",
    text: "Add your company details, location and the stones you deal in.",
  },
  {
    title: "List your products",
    text: "Add photos, sizes, finishes and prices so buyers can find you in search.",
  },
  {
    title: "Get verified",
    text: "Submit GST and business documents. Verified suppliers show a badge on their profile and listings.",
  },
  {
    title: "Reply to buyers",
    text: "Answer enquiries and send quotes from the seller portal.",
  },
];

const FAQS = [
  {
    q: "Is it free for buyers?",
    a: "Yes. Searching, sending enquiries and posting requirements is free for buyers.",
  },
  {
    q: "What does the Verified badge mean?",
    a: "It means StonesDekho has checked the supplier's GST registration and business documents. It does not guarantee quality, so always check samples or photos of the actual lot before you order.",
  },
  {
    q: "How do I pay?",
    a: "StonesDekho does not take payments at the moment. You agree price and payment terms directly with the supplier. Never pay to an account that the supplier has not confirmed with you directly.",
  },
  {
    q: "Can I order custom sizes?",
    a: "Many suppliers cut to size and finish edges. Mention the sizes, thickness, finish and edge profile in your requirement, and attach a drawing if you have one.",
  },
  {
    q: "Do suppliers deliver outside their city?",
    a: "Most suppliers deliver across India, and some export. Add your delivery city to the requirement so the quote can include freight.",
  },
];

function StepList({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <Stagger as="ol" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <StaggerItem key={s.title} className="surface-card hover-lift p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-800 text-base font-bold text-sand-300">
            {i + 1}
          </span>
          <h3 className="type-h3 mt-4">{s.title}</h3>
          <p className="mt-1.5 text-sm text-stone-600">{s.text}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export default function HowItWorksPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <PageHero
        breadcrumb={[{ label: "Home", href: "/" }, { label: "How it works" }]}
        eyebrow="How it works"
        title="Find stone, get quotes, deal directly"
        description="StonesDekho connects stone buyers with Indian quarries, processors and traders."
      />
      <div className="container-wide max-w-6xl pb-16 pt-6 sm:pb-20">
        <section className="mt-10">
          <Reveal><h2 className="type-h2">For buyers</h2></Reveal>
          <StepList steps={BUYER_STEPS} />
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="btn-primary"
            >
              Browse products
            </Link>
            <Link
              href="/request-quote"
              className="btn-secondary"
            >
              Post a requirement
            </Link>
          </div>
        </section>

        <section className="mt-16">
          <Reveal><h2 className="type-h2">For suppliers</h2></Reveal>
          <StepList steps={SELLER_STEPS} />
          <div className="mt-5">
            <a
              href={getPortalUrl("seller", "/register")}
              className="btn-secondary"
            >
              Register as a supplier
            </a>
          </div>
        </section>

        <section className="mt-16">
          <Reveal><h2 className="type-h2">Common questions</h2></Reveal>
          <div className="mt-6 space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="surface-card group px-5 open:border-brand-200 open:shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-stone-900 [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-600 transition-transform duration-300 group-open:rotate-45 group-open:bg-brand-600 group-open:text-white">
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </span>
                </summary>
                <p className="pb-5 pr-12 text-sm leading-relaxed text-stone-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
