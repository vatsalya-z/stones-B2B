import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Seller sign in",
  description: "Sign in to the StonesDekho seller portal to manage listings, enquiries and quotes.",
};

export default function SellerLoginLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-gradient-to-br from-sand-50 via-stone-50 to-brand-50/70 px-4 py-12">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sand-200/50 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-brand-100/60 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-md">{children}</div>
    </div>
  );
}
