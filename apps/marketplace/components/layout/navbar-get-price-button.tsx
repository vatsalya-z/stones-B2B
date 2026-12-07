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
      className="btn-primary h-10 px-4"
    >
      Post requirement
    </Link>
  );
}
