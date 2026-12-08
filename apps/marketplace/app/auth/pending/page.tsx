import Link from "next/link";
import { Clock, ShieldCheck, ArrowRight, Home } from "lucide-react";

export default function SellerPendingPage() {
  const isProd = process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production";
  const sellerBase =
    process.env.NEXT_PUBLIC_SELLER_URL ||
    (isProd ? "https://seller.stonesdekho.com" : "http://localhost:3002");
  const sellerUrl = `${sellerBase}/seller/dashboard`;

  return (
    <div>
      <div className="surface-card w-full space-y-5 p-6 text-center shadow-soft sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-warn-50 border border-warn-200/80 text-warn-600 shadow-xs">
          <Clock className="h-7 w-7 text-warn-700 animate-pulse" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200/80 mb-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Account Successfully Registered</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Seller Profile Verification
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            Your seller registration has been received. Our quarry onboarding desk will verify your business details and GST within{" "}
            <strong className="text-stone-900 font-bold">24–48 business hours</strong>.
          </p>
        </div>

        <div className="rounded-xl bg-stone-50 border border-stone-200/80 p-3.5 text-left text-xs text-stone-600 space-y-1.5">
          <div className="font-bold text-stone-800 flex items-center gap-1.5">
            <span>Next steps for suppliers:</span>
          </div>
          <p>• Open the seller portal and add your products.</p>
          <p>• Submit your GST and business documents to get the Verified badge.</p>
        </div>

        <div className="flex flex-col gap-2.5 pt-2">
          <a
            href={sellerUrl}
            className="btn-primary w-full"
          >
            <span>Open Seller Portal</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            href="/"
            className="btn-secondary w-full"
          >
            <Home className="h-4 w-4 text-stone-400" />
            <span>Return to Marketplace</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
