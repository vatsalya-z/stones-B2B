import type { Metadata } from "next";
import { Breadcrumb } from "@stone/ui";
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

  return (
    <div className="bg-stone-50">
      <div className="container-wide max-w-6xl py-6 sm:py-8">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Post a requirement" }]} />
        <div className="mt-3 max-w-2xl">
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {targetSupplier ? `Get a quote from ${targetSupplier.name}` : "Post your stone requirement"}
          </h1>
          <p className="mt-2 text-sm text-stone-600 sm:text-base">
            {targetSupplier
              ? "Your requirement goes to this supplier. Their quote will come to your buyer dashboard."
              : "Tell us the stone, size and quantity. Matching suppliers send their quotes to your buyer dashboard. Posting is free."}
          </p>
        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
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
            <div className="rounded-lg border border-stone-200 bg-white p-5">
              <h2 className="text-base font-semibold text-stone-900">How it works</h2>
              <ol className="mt-4 space-y-4">
                {STEPS.map((step, i) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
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

            <div className="rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-600">
              <h2 className="text-base font-semibold text-stone-900">Tips for better quotes</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                <li>Give the exact size and thickness, e.g. 600 × 600 × 18 mm.</li>
                <li>Mention the finish: polished, honed, flamed, leather.</li>
                <li>Add the delivery city so suppliers can include freight.</li>
                <li>Attach a drawing or photo for custom work.</li>
              </ul>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-600">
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
