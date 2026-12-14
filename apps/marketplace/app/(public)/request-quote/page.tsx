import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { PublicRfqForm } from "@/features/rfq/public-rfq-form";
import { getSellerBySlug } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Post a Stone Requirement – Get Quotes from Suppliers",
  description:
    "Tell us the stone, size and quantity you need. Your requirement goes to matching Indian marble, granite and sandstone suppliers and their quotes come to your dashboard.",
  alternates: {
    canonical: "/request-quote",
  },
};

interface RequestQuotePageProps {
  searchParams: Promise<{
    supplier?: string;
    material?: string;
    product?: string;
    contact?: string;
  }>;
}

const STEPS = [
  {
    title: "Describe what you need",
    text: "Stone type, size, thickness, finish, quantity and delivery city. Add drawings or photos if you have them.",
  },
  {
    title: "Suppliers send quotes",
    text: "We share your requirement with suppliers who deal in that stone. They reply with price and terms.",
  },
  {
    title: "Compare and decide",
    text: "See every quote in your buyer dashboard, ask questions in chat and pick the one that suits you.",
  },
];

export default async function RequestQuotePage({ searchParams }: RequestQuotePageProps) {
  const sp = await searchParams;
  const currentUser = await getCurrentUser();
  const isCallRequest = sp.contact === "call";

  let targetSupplier = null;
  if (sp.supplier) {
    const seller = await getSellerBySlug(sp.supplier);
    if (seller) {
      targetSupplier = {
        id: seller.id,
        name: seller.businessName,
        slug: seller.slug,
        location: [seller.city, seller.state, seller.country].filter(Boolean).join(", "),
      };
    }
  }

  const heroTitle = isCallRequest
    ? targetSupplier
      ? `Request a call from ${targetSupplier.name}`
      : "Request a supplier callback"
    : targetSupplier
      ? `Get a quote from ${targetSupplier.name}`
      : "Post your stone requirement";

  const heroDescription = isCallRequest
    ? targetSupplier
      ? "Share your phone number and stone requirement. This supplier will call you back with availability and quote."
      : "Share your phone number and requirement so matching suppliers can call you back."
    : targetSupplier
      ? "Your requirement goes to this supplier. Their quote comes to your dashboard."
      : "Tell us the stone, size and quantity. Matching suppliers send you quotes.";

  return (
    <div className="bg-stone-50">
      <PageHero
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Post a requirement" }]}
        eyebrow="Free for buyers"
        title={heroTitle}
        description={heroDescription}
        curveClassName="text-stone-50"
      />
      <div className="container-wide max-w-6xl pb-16 pt-2 sm:pb-20">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <PublicRfqForm
              supplier={targetSupplier}
              initialUserName={currentUser?.email ? currentUser.email.split("@")[0] : null}
              initialUserEmail={currentUser?.email ?? null}
              prefilledMaterial={sp.material ?? null}
              prefilledProduct={sp.product ?? null}
            />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="surface-card p-6">
              <h2 className="text-base font-semibold text-stone-900">How it works</h2>
              <ol className="mt-4 space-y-4">
                {STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-sm font-bold text-sand-300">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{step.title}</p>
                      <p className="mt-0.5 text-sm text-stone-600">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="surface-card p-6 text-sm text-stone-600">
              <h2 className="text-base font-semibold text-stone-900">Tips for better quotes</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                <li>Give the exact size and thickness, e.g. 600 × 600 × 18 mm.</li>
                <li>Mention the finish: polished, honed, flamed, leather.</li>
                <li>Add the delivery city so suppliers can include freight.</li>
                <li>Attach a drawing or photo for custom work.</li>
              </ul>
            </div>

            <div className="surface-card p-6 text-sm text-stone-600">
              <h2 className="text-base font-semibold text-stone-900">Large project or tender?</h2>
              <p className="mt-2">
                Write to us with your BOQ at{" "}
                <a href="mailto:trade@stonesdekho.com" className="font-medium text-brand-700 hover:underline">
                  trade@stonesdekho.com
                </a>
                .
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
