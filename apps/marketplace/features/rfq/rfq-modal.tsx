"use client";

import { BrandLogo } from "@stone/ui";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useRfqModal } from "./rfq-modal-context";
import { SharedRfqForm } from "./shared-rfq-form";

export function RFQModal() {
  const { isOpen, closeRfqModal, prefilledData } = useRfqModal();
  const [mounted, setMounted] = useState(false);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);

  const [isFormDirty, setIsFormDirty] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Safe close handler that checks if user has filled in details
  const handleRequestClose = useCallback(() => {
    if (isFormDirty) {
      const confirmClose = window.confirm(
        "Close this form? What you have typed will be lost."
      );
      if (!confirmClose) return;
    }
    setIsFormDirty(false);
    closeRfqModal();
  }, [closeRfqModal, isFormDirty]);

  // Handle ESC key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleRequestClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleRequestClose]);

  // Focus management & Background scroll lock (locks both html and body to prevent background scrolling)
  useEffect(() => {
    if (!isOpen) return;

    if (typeof document !== "undefined") {
      previousActiveElementRef.current = document.activeElement as HTMLElement;
    }

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const timer = setTimeout(() => {
      if (closeButtonRef.current) {
        closeButtonRef.current.focus();
      }
    }, 50);

    return () => {
      clearTimeout(timer);
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.overflow = originalBodyOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      if (previousActiveElementRef.current && typeof previousActiveElementRef.current.focus === "function") {
        previousActiveElementRef.current.focus();
      }
    };
  }, [isOpen]);

  // Handle backdrop click
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (modalContentRef.current && !modalContentRef.current.contains(e.target as Node)) {
        handleRequestClose();
      }
    },
    [handleRequestClose],
  );

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
      aria-describedby="rfq-modal-description"
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 sm:items-center sm:p-6"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalContentRef}
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-xl border border-stone-200 bg-white shadow-2xl sm:rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 px-5 py-4">
          <div>
            <BrandLogo markSize={22} textClassName="text-sm" />
            <h2 id="rfq-modal-title" className="mt-3 text-lg font-bold text-stone-900">
              Post your requirement
            </h2>
            <p id="rfq-modal-description" className="mt-0.5 text-sm text-stone-600">
              Tell us what you need. Suppliers who deal in this stone will send you quotes.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleRequestClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          <SharedRfqForm
            isModal={true}
            initialData={prefilledData}
            onCancel={closeRfqModal}
            onDirtyChange={setIsFormDirty}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
