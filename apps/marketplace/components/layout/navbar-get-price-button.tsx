"use client";

import Link from "next/link";
import { useRfqModal } from "@/features/rfq/rfq-modal-context";

/** Primary header action: opens the requirement form on the current page. */
export function NavbarGetPriceButton() {
  const { openRfqModal } = useRfqModal();

  return (
    <Link
      href="/request-quote"
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
          e.preventDefault();
          openRfqModal();
        }
      }}
      className="inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
    >
      Post requirement
    </Link>
  );
}
