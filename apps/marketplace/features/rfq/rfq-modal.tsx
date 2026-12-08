"use client";

import { useCallback, useState } from "react";
import { BrandLogo } from "@stone/ui";
import { Sheet } from "@/components/ui/sheet";
import { useRfqModal } from "./rfq-modal-context";
import { SharedRfqForm } from "./shared-rfq-form";

export function RFQModal() {
  const { isOpen, closeRfqModal, prefilledData } = useRfqModal();
  const [isFormDirty, setIsFormDirty] = useState(false);

  // Ask before throwing away what the buyer has typed.
  const handleRequestClose = useCallback(() => {
    if (isFormDirty && !window.confirm("Close this form? What you have typed will be lost.")) return;
    setIsFormDirty(false);
    closeRfqModal();
  }, [closeRfqModal, isFormDirty]);

  return (
    <Sheet
      open={isOpen}
      onClose={handleRequestClose}
      size="lg"
      badge={<BrandLogo markSize={24} textClassName="text-sm" />}
      title="Post your requirement"
      description="Suppliers who deal in this stone will send you quotes."
    >
      <SharedRfqForm isModal initialData={prefilledData} onCancel={closeRfqModal} onDirtyChange={setIsFormDirty} />
    </Sheet>
  );
}
