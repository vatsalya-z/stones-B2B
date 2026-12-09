"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Sheet } from "@/components/ui/sheet";
import { ProductEnquiryForm, type ProductEnquiryFormProps } from "./product-enquiry-form";

/** Any link to `#enquiry` on the product page opens this popup. */
export const ENQUIRY_HASH = "#enquiry";

interface ProductEnquirySheetProps extends ProductEnquiryFormProps {
  priceLabel: string;
  imageSrc?: string | null;
}

export function ProductEnquirySheet({ priceLabel, imageSrc, ...formProps }: ProductEnquirySheetProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => setOpen(window.location.hash === ENQUIRY_HASH);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    if (window.location.hash === ENQUIRY_HASH) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Get the best price"
      description="Share your city and mobile number to get prices."
      badge={
        <span className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-2 pr-3">
          <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-stone-200">
            {imageSrc ? <Image src={imageSrc} alt="" fill sizes="44px" className="object-cover" /> : null}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-stone-900">{formProps.productName}</span>
            <span className="block text-xs text-stone-600">{priceLabel}</span>
          </span>
        </span>
      }
    >
      <ProductEnquiryForm {...formProps} />
    </Sheet>
  );
}

/** Phone-only bar fixed to the bottom of the product page. */
export function ProductMobileBar({ priceLabel, isShowcase }: { priceLabel: string; isShowcase: boolean }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 shadow-[0_-6px_20px_-12px_rgba(24,35,31,0.35)] backdrop-blur sm:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-stone-500">Price</p>
          <p className="truncate text-sm font-bold text-stone-900">{priceLabel}</p>
        </div>
        <a href={ENQUIRY_HASH} className="btn-primary h-11 shrink-0 px-5">
          {isShowcase ? "Get quotes" : "Get best price"}
        </a>
      </div>
    </div>
  );
}
