import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@stone/ui";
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
    <ol className="mt-5 grid gap-4 sm:grid-cols-2">
      {steps.map((s, i) => (
        <li key={s.title} className="rounded-lg border border-stone-200 bg-white p-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
            {i + 1}
          </span>
          <h3 className="mt-3 text-base font-semibold text-stone-900">{s.title}</h3>
          <p className="mt-1 text-sm text-stone-600">{s.text}</p>
        </li>
      ))}
    </ol>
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
    <div className="bg-stone-50">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div className="container-wide max-w-5xl py-8 sm:py-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "How it works" }]} />
        <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">How StonesDekho works</h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-600 sm:text-base">
          StonesDekho connects people who buy natural stone with Indian quarries, processors and traders. Buyers
          deal with suppliers directly.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-stone-900">For buyers</h2>
          <StepList steps={BUYER_STEPS} />
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Browse products
            </Link>
            <Link
              href="/request-quote"
              className="inline-flex h-11 items-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
            >
              Post a requirement
            </Link>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold text-stone-900">For suppliers</h2>
          <StepList steps={SELLER_STEPS} />
          <div className="mt-5">
            <a
              href={getPortalUrl("seller", "/register")}
              className="inline-flex h-11 items-center rounded-lg border border-stone-300 bg-white px-5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
            >
              Register as a supplier
            </a>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold text-stone-900">Common questions</h2>
          <dl className="mt-5 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
            {FAQS.map((faq) => (
              <div key={faq.q} className="p-5">
                <dt className="font-semibold text-stone-900">{faq.q}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-stone-600">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
