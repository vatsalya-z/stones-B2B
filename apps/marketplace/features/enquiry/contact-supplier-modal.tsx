"use client";

import { Sheet } from "@/components/ui/sheet";

import React, { useState, useActionState, useId } from "react";
import Link from "next/link";
import {
  submitSupplierEnquiry,
  type SupplierEnquiryActionResult,
} from "./supplier-enquiry-actions";

export interface ContactSupplierModalProps {
  sellerId: string;
  sellerSlug: string;
  sellerName: string;
  materialsSupplied?: string[];
  initialUserName?: string | null;
  initialUserEmail?: string | null;
}

const initialState: SupplierEnquiryActionResult = {
  success: false,
};

export function ContactSupplierModal({
  sellerId,
  sellerSlug,
  sellerName,
  materialsSupplied = [],
  initialUserName = "",
  initialUserEmail = "",
}: ContactSupplierModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const clientRequestId = useId();
  const [state, formAction, isPending] = useActionState(submitSupplierEnquiry, initialState);

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  return (
    <>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleOpen}
        className="btn-secondary"
      >
        <svg
          className="h-4 w-4 text-stone-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
          />
        </svg>
        <span>Contact supplier</span>
      </button>

      <Sheet
        open={isOpen}
        onClose={handleClose}
        title={`Contact ${sellerName}`}
        description="Your enquiry goes straight to the supplier."
      >
            <div className="space-y-5">
              {state.success ? (
                /* Success State */
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-stone-900">Enquiry sent</h3>
                  <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                    Your enquiry has been sent to{" "}
                    <span className="font-semibold text-stone-800">{sellerName}</span>.
                  </p>
                  <div className="inline-block rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-mono font-semibold text-stone-800">
                    Ref ID: {state.referenceNumber}
                  </div>

                  {state.isGuest && (
                    <div className="mt-4 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-left space-y-2">
                      <p className="text-sm font-semibold text-brand-900">
                        Track replies in one place
                      </p>
                      <p className="text-sm text-brand-800 leading-relaxed">
                        Create a buyer account to see supplier replies and quotes in your dashboard.
                      </p>
                      <div className="pt-1">
                        <Link
                          href="/register"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
                        >
                          Create a buyer account →
                        </Link>
                      </div>
                    </div>
                  )}

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="btn-primary"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                /* Enquiry Form */
                <form action={formAction} className="space-y-4">
                  {/* Hidden context fields */}
                  <input type="hidden" name="seller_id" value={sellerId} />
                  <input type="hidden" name="seller_slug" value={sellerSlug} />
                  <input type="hidden" name="seller_name" value={sellerName} />
                  <input type="hidden" name="client_request_id" value={clientRequestId} />
                  {/* Honeypot field for spam prevention */}
                  <div className="hidden" aria-hidden="true">
                    <input type="text" name="hp_website" tabIndex={-1} autoComplete="off" />
                  </div>

                  {state.error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                      {state.error}
                    </div>
                  )}

                  {/* Stone Material & Quantity Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-base">
                        Stone *
                      </label>
                      {materialsSupplied.length > 0 ? (
                        <div className="space-y-1">
                          <input
                            type="text"
                            name="material"
                            list="materials-list"
                            placeholder="e.g. Makrana White Marble"
                            required
                            className="input-base"
                            defaultValue={materialsSupplied[0] || ""}
                          />
                          <datalist id="materials-list">
                            {materialsSupplied.map((m) => (
                              <option key={m} value={m} />
                            ))}
                          </datalist>
                        </div>
                      ) : (
                        <input
                          type="text"
                          name="material"
                          placeholder="e.g. Natural Stone Slabs"
                          required
                          className="input-base"
                        />
                      )}
                      {state.fieldErrors?.material && (
                        <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.material}</p>
                      )}
                    </div>

                    <div>
                      <label className="label-base">
                        Quantity *
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          name="quantity"
                          min="1"
                          step="any"
                          placeholder="e.g. 5000"
                          required
                          className="input-base flex-1"
                        />
                        <select name="unit" defaultValue="sq_ft" className="input-base w-28">
                          <option value="sq_ft">Sq Ft</option>
                          <option value="sq_m">Sq M</option>
                          <option value="slab">Slabs</option>
                          <option value="ton">Tons</option>
                          <option value="metric_ton">Metric Ton</option>
                          <option value="piece">Pieces</option>
                          <option value="custom">Custom</option>
                        </select>
                      </div>
                      {state.fieldErrors?.quantity && (
                        <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.quantity}</p>
                      )}
                    </div>
                  </div>

                  {/* Contact Name & Company */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-base">
                        Your name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        defaultValue={initialUserName || ""}
                        placeholder="Your name"
                        required
                        className="input-base"
                      />
                      {state.fieldErrors?.name && (
                        <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="label-base">
                        Company (optional)
                      </label>
                      <input
                        type="text"
                        name="company_name"
                        placeholder="Company name"
                        className="input-base"
                      />
                      {state.fieldErrors?.companyName && (
                        <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.companyName}</p>
                      )}
                    </div>
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-base">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        defaultValue={initialUserEmail || ""}
                        placeholder="you@company.com"
                        required
                        className="input-base"
                      />
                      {state.fieldErrors?.email && (
                        <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="label-base">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        placeholder="+91"
                        required
                        className="input-base"
                      />
                      {state.fieldErrors?.phone && (
                        <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Delivery Location / Port */}
                  <div>
                    <label className="label-base">
                      Delivery city (optional)
                    </label>
                    <input
                      type="text"
                      name="delivery_location"
                      placeholder="e.g. Jaipur, Delhi NCR"
                      className="input-base"
                    />
                    {state.fieldErrors?.deliveryLocation && (
                      <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.deliveryLocation}</p>
                    )}
                  </div>

                  {/* Requirement Message */}
                  <div>
                    <label className="label-base">
                      What do you need? *
                    </label>
                    <textarea
                      name="message"
                      rows={3}
                      placeholder="Size, thickness, finish, delivery date…"
                      required
                      className="input-base resize-none"
                    />
                    {state.fieldErrors?.message && (
                      <p className="mt-1.5 text-xs text-red-600">{state.fieldErrors.message}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-5">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="btn-ghost"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="btn-primary"
                    >
                      {isPending ? (
                        <>
                          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          <span>Sending…</span>
                        </>
                      ) : (
                        <span>Send enquiry</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
      </Sheet>
    </>
  );
}

