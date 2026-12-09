"use client";

import React, { useActionState, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { submitPublicRfq, type RfqActionResult } from "./public-rfq-actions";

export interface ProductEnquiryFormProps {
  productId: string;
  productSlug: string;
  productName: string;
  materialType?: string | null;
  finish?: string | null;
  thickness?: number | null;
  length?: number | null;
  width?: number | null;
  unit: string;
  moq?: number | null;
  supplierId?: string | null;
  supplierSlug?: string | null;
  supplierName: string;
  isShowcase: boolean;
  currentUser?: {
    id: string;
    email: string;
    name?: string | null;
    companyName?: string | null;
    phone?: string | null;
  } | null;
  className?: string;
}

const initialState: RfqActionResult = { success: false };

const UNITS = [
  { value: "sq_ft", label: "sq ft" },
  { value: "sq_m", label: "sq m" },
  { value: "slab", label: "Slabs" },
  { value: "piece", label: "Pieces" },
  { value: "ton", label: "Tons" },
  { value: "box", label: "Boxes" },
];

const FINISHES = ["Polished", "Honed", "Flamed", "Leather", "Natural", "Sandblasted"];

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null;
}

/**
 * Short "get best price" form. Only city and mobile number are required;
 * size, finish and a note sit under "Add details" so the form stays small.
 */
export function ProductEnquiryForm({
  productId,
  productSlug,
  productName,
  materialType = "Marble",
  finish,
  thickness,
  length,
  width,
  unit = "sq_ft",
  moq,
  supplierId = null,
  supplierSlug = null,
  supplierName,
  isShowcase,
  currentUser = null,
  className = "",
}: ProductEnquiryFormProps) {
  const clientRequestId = useId();
  const [state, formAction, isPending] = useActionState(submitPublicRfq, initialState);
  const unitValue = UNITS.some((u) => u.value === unit) ? unit : "sq_ft";
  const [clientErrors, setClientErrors] = useState<{ deliveryLocation?: string; phone?: string }>({});
  const errors: Partial<Record<string, string>> = { ...(state.fieldErrors ?? {}), ...clientErrors };

  // Check the two required fields here so a mistake does not clear what was typed.
  function validate(e: FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const city = String(data.get("delivery_location") ?? "").trim();
    const digits = String(data.get("phone") ?? "").replace(/\D/g, "");
    const next: typeof clientErrors = {};
    if (city.length < 2) next.deliveryLocation = "Enter your delivery city";
    if (digits.length < 10 || digits.length > 13) next.phone = "Enter a 10-digit mobile number";
    setClientErrors(next);
    if (Object.keys(next).length) e.preventDefault();
  }

  if (state.success) {
    return (
      <div className={`py-6 text-center ${className}`}>
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-8 ring-brand-50/60">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-stone-900">Request sent</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-stone-600">
          {isShowcase
            ? "We are sharing your request with suppliers who deal in this stone. They will contact you on your mobile."
            : `${supplierName} will reply with their price. You will also see the reply in your account.`}
        </p>
        {state.referenceNumber ? (
          <p className="mt-3 text-xs text-stone-500">
            Reference <span className="font-mono font-semibold text-stone-800">{state.referenceNumber}</span>
          </p>
        ) : null}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href={state.isGuest ? "/register?next=/buyer/rfqs" : "/buyer/rfqs"} className="btn-primary">
            {state.isGuest ? "Create account to track replies" : "View my requests"}
          </Link>
          <Link
            href={`/request-quote?product=${encodeURIComponent(productSlug)}&supplier=${encodeURIComponent(supplierSlug || "")}`}
            className="btn-secondary"
          >
            Post a bigger requirement
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={validate} className={`space-y-4 ${className}`} noValidate>
      <input type="hidden" name="client_request_id" value={clientRequestId} />
      <input type="hidden" name="hp_project_url" value="" />
      <input type="hidden" name="product_id" value={productId} />
      <input type="hidden" name="supplier_slug" value={supplierSlug || ""} />
      <input type="hidden" name="supplier_id" value={supplierId || ""} />
      <input type="hidden" name="material_type" value={materialType || "Natural stone"} />
      <input type="hidden" name="stone_variety" value={productName} />

      {state.error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-3">
        <div>
          <label htmlFor="rfq_quantity" className="label-base">
            Quantity
          </label>
          <input
            id="rfq_quantity"
            name="quantity"
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            defaultValue={moq || undefined}
            placeholder="e.g. 1000"
            className="input-base"
          />
          <FieldError message={errors.quantity} />
        </div>
        <div>
          <label htmlFor="rfq_unit" className="label-base">
            Unit
          </label>
          <select id="rfq_unit" name="unit" defaultValue={unitValue} className="input-base">
            {UNITS.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="rfq_delivery" className="label-base">
          Delivery city
        </label>
        <input
          id="rfq_delivery"
          name="delivery_location"
          type="text"
          autoComplete="address-level2"
          required
          placeholder="e.g. Jaipur"
          className="input-base"
        />
        <FieldError message={errors.deliveryLocation} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="rfq_phone" className="label-base">
            Mobile number
          </label>
          <input
            id="rfq_phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            defaultValue={currentUser?.phone || ""}
            placeholder="98765 43210"
            className="input-base"
          />
          <FieldError message={errors.phone} />
        </div>
        <div>
          <label htmlFor="rfq_name" className="label-base">
            Your name
          </label>
          <input
            id="rfq_name"
            name="name"
            type="text"
            autoComplete="name"
            defaultValue={currentUser?.name || ""}
            placeholder="Full name"
            className="input-base"
          />
          <FieldError message={errors.name} />
        </div>
      </div>

      <div>
        <label htmlFor="rfq_email" className="label-base">
          Email <span className="font-normal text-stone-500">(optional)</span>
        </label>
        <input
          id="rfq_email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={currentUser?.email || ""}
          placeholder="you@company.com"
          className="input-base"
        />
        <FieldError message={errors.email} />
      </div>

      <details className="group rounded-xl border border-stone-200 bg-stone-50/60">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-stone-800 [&::-webkit-details-marker]:hidden">
          Add size, finish or a note
          <ChevronDown className="h-4 w-4 text-stone-500 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-3 border-t border-stone-200 px-4 pb-4 pt-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rfq_thickness" className="label-base">
                Thickness
              </label>
              <input
                id="rfq_thickness"
                name="thickness"
                type="text"
                defaultValue={thickness ? `${thickness} mm` : ""}
                placeholder="e.g. 18 mm"
                className="input-base"
              />
            </div>
            <div>
              <label htmlFor="rfq_finish" className="label-base">
                Finish
              </label>
              <input
                id="rfq_finish"
                name="finish"
                type="text"
                list="rfq_finish_options"
                defaultValue={finish || ""}
                placeholder="e.g. Polished"
                className="input-base"
              />
              <datalist id="rfq_finish_options">
                {FINISHES.map((f) => (
                  <option key={f} value={f} />
                ))}
              </datalist>
            </div>
          </div>
          <div>
            <label htmlFor="rfq_dimensions" className="label-base">
              Size
            </label>
            <input
              id="rfq_dimensions"
              name="dimensions"
              type="text"
              defaultValue={length && width ? `${length} × ${width} mm` : ""}
              placeholder="e.g. 600 × 600 mm"
              className="input-base"
            />
          </div>
          <div>
            <label htmlFor="rfq_notes" className="label-base">
              Note for the supplier
            </label>
            <textarea
              id="rfq_notes"
              name="project_notes"
              rows={3}
              placeholder={`Anything else about ${productName}: edge, packing, timeline…`}
              className="input-base"
            />
          </div>
        </div>
      </details>

      <div className="pt-1">
        <button type="submit" disabled={isPending} className="btn-primary btn-lg w-full">
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Sending…
            </>
          ) : isShowcase ? (
            "Get quotes"
          ) : (
            "Get best price"
          )}
        </button>
        <p className="mt-2 text-center text-xs text-stone-500">
          Free, no obligation.{" "}
          {isShowcase ? "Sent to suppliers who deal in this stone." : `Sent only to ${supplierName}.`}
        </p>
      </div>
    </form>
  );
}
