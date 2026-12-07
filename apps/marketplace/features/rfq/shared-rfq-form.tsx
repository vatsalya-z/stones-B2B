"use client";

import React, { useState, useEffect, useActionState, useId, useRef } from "react";
import Link from "next/link";
import { trackGenerateLead } from "@/lib/analytics/gtag";
import {
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Lock,
  Search,
  MapPin,
  Phone,
  Send,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { submitPublicRfq, type RfqActionResult } from "./public-rfq-actions";
import type { RfqPrefilledData } from "./rfq-modal-context";

export interface SharedRfqFormProps {
  supplier?: {
    id: string;
    name: string;
    slug: string;
    location: string;
  } | null;
  initialData?: RfqPrefilledData | null;
  initialUserName?: string | null;
  initialUserEmail?: string | null;
  initialUserPhone?: string | null;
  isModal?: boolean;
  onSuccess?: (referenceNumber: string) => void;
  onCancel?: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
}

const initialState: RfqActionResult = {
  success: false,
};

const POPULAR_STONES = [
  "Agra Red Sandstone",
  "Dholpur Beige Sandstone",
  "Makrana White Marble",
  "Black Galaxy Granite",
  "Kota Blue Stone",
  "Classic Travertine",
  "Translucent Honey Onyx",
  "Amethyst / Agate Gemstone",
  "Kund Black Slate",
  "Natural River Pebbles",
];

const QUICK_QUANTITIES = [
  { value: 500, label: "500 sq.ft" },
  { value: 1000, label: "1,000 sq.ft" },
  { value: 2500, label: "2,500 sq.ft" },
  { value: 5000, label: "5,000+ sq.ft" },
];

const THICKNESS_OPTIONS = [
  { value: "18mm", label: "18 mm (Standard Slab)" },
  { value: "20mm", label: "20 mm (Commercial)" },
  { value: "30mm", label: "30 mm (Paving / Cladding)" },
  { value: "Custom", label: "Custom / Block" },
];

const FINISH_OPTIONS = [
  { value: "Mirror Polished", label: "Mirror Polished" },
  { value: "Honed", label: "Honed / Matte" },
  { value: "Flamed", label: "Flamed" },
  { value: "Natural Cleft", label: "Natural Cleft" },
  { value: "Leather Finish", label: "Leather / Antique" },
];

const UNIT_OPTIONS = [
  { value: "sq_ft", label: "sq.ft (Square Feet)" },
  { value: "sq_m", label: "sq.m (Square Metres)" },
  { value: "tonnes", label: "Metric Tonnes" },
  { value: "containers", label: "20ft Containers" },
];

export function SharedRfqForm({
  supplier = null,
  initialData = null,
  initialUserName = "",
  initialUserEmail = "",
  initialUserPhone = "",
  isModal = false,
  onSuccess,
  onCancel,
  onDirtyChange,
}: SharedRfqFormProps) {
  const clientRequestId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(submitPublicRfq, initialState);
  const [isDirty, setIsDirty] = useState(false);

  // Client-side auth state
  const [authData, setAuthData] = useState<{
    authenticated: boolean;
    user: { id: string; email: string; name: string | null; phone: string | null } | null;
    isBuyer: boolean;
  }>({
    authenticated: false,
    user: null,
    isBuyer: false,
  });

  const [copied, setCopied] = useState(false);

  // Form field states
  const prefilledProduct =
    initialData?.materialType ||
    initialData?.stoneVariety ||
    "";
  const [productQuery, setProductQuery] = useState(prefilledProduct);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [quantity, setQuantity] = useState<number>(1000);
  const [unit, setUnit] = useState("sq_ft");

  // Optional specs accordion
  const [showMoreSpecs, setShowMoreSpecs] = useState(false);
  const [selectedThickness, setSelectedThickness] = useState("18mm");
  const [selectedFinish, setSelectedFinish] = useState("Mirror Polished");

  useEffect(() => {
    let isMounted = true;
    async function loadAuth() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && data.authenticated && data.user) {
          setAuthData({
            authenticated: true,
            user: data.user,
            isBuyer: Array.isArray(data.roles) && data.roles.includes("buyer"),
          });
        }
      } catch {
        // Fall back to unauthenticated / guest
      }
    }
    loadAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (state.success) {
      trackGenerateLead({
        leadSource: "rfq_form",
        supplierSlug: supplier?.slug,
      });
      setIsDirty(false);
      onDirtyChange?.(false);
      if (state.referenceNumber && onSuccess) {
        onSuccess(state.referenceNumber);
      }
    }
  }, [state.success, state.referenceNumber, onSuccess, onDirtyChange, supplier?.slug]);

  const handleUserInteraction = () => {
    if (!isDirty) {
      setIsDirty(true);
      onDirtyChange?.(true);
    }
  };

  const copyRefNumber = (ref: string) => {
    navigator.clipboard?.writeText(ref);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. Success Screen (Displays when quotation is logged with live RFQ reference)
  if (state.success) {
    return (
      <div className="rounded-lg border border-stone-200/90 bg-white p-6 sm:p-10 text-center shadow-lg shadow-stone-900/5 space-y-4 my-auto">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-6 ring-emerald-50/60">
          <CheckCircle2 className="h-8 w-8 stroke-[2.2]" />
        </div>

        <div className="space-y-1.5">
          <span className="inline-block rounded-full bg-emerald-100/90 px-3 py-0.5 text-sm font-semibold text-emerald-800 border border-emerald-200">
            Requirement posted
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-stone-900">
            Your requirement has been sent
          </h3>
          <p className="mx-auto max-w-md text-xs text-stone-600 leading-relaxed">
            We are sharing it with suppliers who deal in this stone. Their quotes will come to your buyer dashboard.
          </p>
        </div>

        {/* Reference Pill */}
        {state.referenceNumber && (
          <div className="mx-auto inline-flex items-center gap-3 rounded-lg border border-stone-200/90 bg-stone-50 px-4 py-2.5">
            <div className="text-left">
              <span className="block text-xs font-bold text-stone-500">
                Reference number
              </span>
              <span className="font-mono text-sm font-semibold text-stone-900">
                {state.referenceNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={() => copyRefNumber(state.referenceNumber!)}
              className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/80 hover:text-stone-900 transition-colors cursor-pointer"
              title="Copy Reference"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600 stroke-[2.4]" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        )}

        {/* Guest conversion banner */}
        {!authData.authenticated && (
          <div className="rounded-lg border border-brand-200/90 bg-brand-50/80 p-3.5 text-left text-xs space-y-1.5">
            <div className="flex items-start gap-2">
              <div>
                <strong className="font-bold text-brand-950 text-xs">
                  Track your quotes
                </strong>
                <p className="text-stone-700 text-sm leading-tight mt-0.5">
                  Create a buyer account to see and compare every quote in one place.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-1 border-t border-brand-200/60 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand-900 hover:text-brand-950 hover:underline"
              >
                <span>Create a buyer account</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {isModal && onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-5 py-2 text-xs font-bold text-white hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Done
            </button>
          ) : (
            <>
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 text-xs font-bold transition-all"
              >
                Browse products
              </Link>
              <Link
                href="/suppliers"
                className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white hover:bg-stone-50 px-5 py-2 text-xs font-bold text-stone-800 transition-all"
              >
                Browse suppliers
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  // 2. Active Form
  const prefilledLocation = initialData?.deliveryLocation || "";
  const effectiveUserName =
    authData.user?.name || initialUserName || (authData.user?.email ? authData.user.email.split("@")[0] : "");
  const effectiveUserEmail = authData.user?.email || initialUserEmail || "";
  const effectiveUserPhone = authData.user?.phone || initialUserPhone || "";

  const handlePrimaryButtonClick = () => {
    if (!formRef.current) return;
    if (!formRef.current.reportValidity()) return;
    formRef.current.requestSubmit();
  };

  const filteredSuggestions = POPULAR_STONES.filter((stone) =>
    stone.toLowerCase().includes(productQuery.toLowerCase().trim()),
  );

  // ---------------------------------------------------------------------------
  // RENDER COMPACT MODAL VIEW (WHEN isModal === true)
  // ---------------------------------------------------------------------------
  if (isModal) {
    return (
      <form
        ref={formRef}
        action={formAction}
        onInput={handleUserInteraction}
        onChange={handleUserInteraction}
        className="space-y-4"
      >
        {/* Backend hidden fields */}
        <input type="hidden" name="supplier_slug" value={supplier?.slug ?? ""} />
        <input type="hidden" name="supplier_id" value={supplier?.id ?? ""} />
        <input type="hidden" name="client_request_id" value={clientRequestId} />
        <input type="hidden" name="material_type" value={productQuery || "Natural Stone"} />
        <div className="hidden" aria-hidden="true">
          <input type="text" name="hp_project_url" tabIndex={-1} autoComplete="off" />
        </div>

        {state.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            {state.error}
          </div>
        )}

        {/* Compact 3 Core Fields */}
        <div className="space-y-4">
          {/* Field 1: Product / Stone Name */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-800">
              Stone or product <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-600">
                <Search className="h-4 w-4" />
              </div>
              <input
                type="text"
                name="product_name"
                value={productQuery}
                onChange={(e) => {
                  setProductQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => {
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                placeholder="e.g. Makrana white marble, Black galaxy granite"
                required
                autoComplete="off"
                className="w-full h-11 rounded-lg border border-stone-300 bg-white pl-10 pr-3 text-sm text-stone-900 placeholder-stone-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 transition-colors font-medium"
              />

              {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="absolute z-20 left-0 right-0 top-full mt-1 max-h-44 overflow-y-auto rounded-lg border border-stone-200 bg-white py-1 shadow-lg text-xs">
                  {filteredSuggestions.map((stone) => (
                    <button
                      key={stone}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setProductQuery(stone);
                        setShowSuggestions(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-stone-50 hover:text-brand-600 flex items-center justify-between text-stone-700 transition-colors cursor-pointer"
                    >
                      <span>{stone}</span>
                      <span className="text-xs text-stone-400">Select</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-stone-500 font-medium">Popular:</span>
              {POPULAR_STONES.slice(0, 4).map((stone) => (
                <button
                  key={stone}
                  type="button"
                  onClick={() => setProductQuery(stone)}
                  className="inline-flex items-center rounded-md bg-stone-50 hover:bg-stone-100 border border-stone-200 px-2 py-0.5 text-xs text-stone-700 hover:text-brand-600 transition-colors cursor-pointer"
                >
                  {stone}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Mobile Number & Delivery Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-800">
                Mobile number <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  type="tel"
                  name="phone"
                  defaultValue={effectiveUserPhone}
                  placeholder="e.g. +91 98765 43210"
                  required
                  className="w-full h-11 rounded-lg border border-stone-300 bg-white pl-10 pr-3 text-sm text-stone-900 placeholder-stone-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 transition-colors"
                />
              </div>
              {state.fieldErrors?.phone && (
                <p className="mt-1 text-xs text-red-600">{state.fieldErrors.phone}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-800">
                Delivery city <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">
                  <MapPin className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  name="delivery_location"
                  defaultValue={prefilledLocation}
                  placeholder="e.g. Delhi NCR, Jaipur, Mumbai"
                  required
                  className="w-full h-11 rounded-lg border border-stone-300 bg-white pl-10 pr-3 text-sm text-stone-900 placeholder-stone-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 transition-colors"
                />
              </div>
              {state.fieldErrors?.deliveryLocation && (
                <p className="mt-1 text-xs text-red-600">{state.fieldErrors.deliveryLocation}</p>
              )}
            </div>
          </div>

          <input type="hidden" name="name" value={effectiveUserName || "Stone Buyer"} />
          <input type="hidden" name="email" value={effectiveUserEmail || ""} />
        </div>

        {/* Bottom Submission Bar */}
        <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-1.5 text-xs text-stone-500">
            <div className="flex h-4.5 w-4.5 items-center justify-center rounded-md bg-brand-50 text-brand-600 shrink-0">
              <Lock className="h-2.5 w-2.5 stroke-[2.2]" />
            </div>
            <span>Shared only with suppliers who deal in this stone.</span>
          </div>

          <button
            type="button"
            onClick={handlePrimaryButtonClick}
            disabled={isPending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50 sm:w-auto"
          >
            {isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Sending…</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Get quotes</span>
              </>
            )}
          </button>
        </div>
      </form>
    );
  }

  // ---------------------------------------------------------------------------
  // RENDER ULTRA-PREMIUM FAST-FILL PAGE FORM (WHEN isModal === false)
  // ---------------------------------------------------------------------------
  return (
    <form
      ref={formRef}
      action={formAction}
      onInput={handleUserInteraction}
      onChange={handleUserInteraction}
      className="rounded-lg border border-stone-200/90 bg-white p-4 sm:p-7 shadow-xl shadow-stone-900/5 space-y-4"
    >
      {/* Backend hidden fields */}
      <input type="hidden" name="supplier_slug" value={supplier?.slug ?? ""} />
      <input type="hidden" name="supplier_id" value={supplier?.id ?? ""} />
      <input type="hidden" name="client_request_id" value={clientRequestId} />
      <input type="hidden" name="material_type" value={productQuery || "Natural Stone"} />
      <div className="hidden" aria-hidden="true">
        <input type="text" name="hp_project_url" tabIndex={-1} autoComplete="off" />
      </div>

      {state.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-800">
          {state.error}
        </div>
      )}

      {/* Target Supplier Banner if Requesting from a specific seller */}
      {supplier && (
        <div className="rounded-lg bg-brand-50/90 border border-brand-200/80 p-3.5 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-brand-800 bg-brand-100/90 px-2 py-0.2 rounded-md">
              Sending to
            </span>
            <h4 className="text-sm font-semibold text-stone-900">{supplier.name}</h4>
            <p className="text-sm text-stone-600 flex items-center gap-1">
              <MapPin className="h-3 w-3 text-brand-700" />
              <span>{supplier.location}</span>
            </p>
          </div>
          <div className="flex items-center gap-1 text-sm font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/80">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Supplier</span>
          </div>
        </div>
      )}

      {/* Form Top Title & Fast-Fill Badge */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-100">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-stone-900">
            Your requirement
          </h3>
          <p className="text-xs text-stone-500 font-medium">
            Stone, quantity, delivery city and mobile number are enough to start.
          </p>
        </div>
      </div>

      {/* ── STEP 1: STONE VARIETY ── */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-stone-800">Stone or product <span className="text-red-600">*</span>
        </label>
        <div className="relative">
          <Search className="h-4 w-4 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.2]" />
          <input
            type="text"
            name="product_name"
            value={productQuery}
            onChange={(e) => {
              setProductQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => {
              setTimeout(() => setShowSuggestions(false), 200);
            }}
            placeholder="e.g. Makrana white marble, Black galaxy granite, Kota blue"
            required
            autoComplete="off"
            className="w-full h-11 rounded-lg border border-stone-300 bg-white pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15"
          />

          {/* Autocomplete Dropdown */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute z-30 left-0 right-0 top-full mt-1.5 max-h-48 overflow-y-auto rounded-lg border border-stone-200 bg-white py-1 shadow-xl text-xs sm:text-sm">
              {filteredSuggestions.map((stone) => (
                <button
                  key={stone}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setProductQuery(stone);
                    setShowSuggestions(false);
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-brand-50 hover:text-brand-800 flex items-center justify-between text-stone-700 transition-colors cursor-pointer"
                >
                  <span className="font-semibold">{stone}</span>
                  <span className="text-xs text-stone-400">Select</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── STEP 2: QUANTITY & UNIT (COMPACT ROW) ── */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-stone-800">Quantity <span className="text-red-600">*</span>
        </label>
        <div className="flex gap-2.5">
          <div className="w-1/2 relative">
            <input
              type="number"
              name="quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              min={1}
              step="any"
              required
              className="w-full h-11 rounded-lg border border-stone-300 bg-white px-3.5 text-sm text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15"
            />
          </div>
          <div className="w-1/2 relative">
            <select
              name="unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-800 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15 cursor-pointer"
            >
              {UNIT_OPTIONS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Quantity Chips */}
        <div className="grid grid-cols-4 gap-1.5 w-full pt-0.5">
          {QUICK_QUANTITIES.map((q) => (
            <button
              key={q.value}
              type="button"
              onClick={() => setQuantity(q.value)}
              className={`w-full py-1 text-center text-xs sm:text-xs font-semibold transition-colors border rounded-lg cursor-pointer ${
                quantity === q.value
                  ? "bg-brand-100 border-brand-300 text-brand-900 font-bold "
                  : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── STEP 3: DESTINATION & CONTACT (2-COL COMPACT ROW) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Delivery Location */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-800">Delivery city <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <MapPin className="h-4 w-4 text-brand-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2]" />
            <input
              type="text"
              name="delivery_location"
              defaultValue={prefilledLocation}
              placeholder="e.g. Delhi NCR, Bangalore, Mumbai"
              required
              className="w-full h-11 rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15"
            />
          </div>
          {state.fieldErrors?.deliveryLocation && (
            <p className="mt-1 text-sm text-red-600 font-semibold">
              {state.fieldErrors.deliveryLocation}
            </p>
          )}
        </div>

        {/* Mobile Number */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-stone-800">Mobile number (WhatsApp) <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Phone className="h-4 w-4 text-brand-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2]" />
            <input
              type="tel"
              name="phone"
              defaultValue={effectiveUserPhone}
              placeholder="e.g. +91 98765 43210"
              required
              className="w-full h-11 rounded-lg border border-stone-300 bg-white pl-9 pr-3 text-sm text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15"
            />
          </div>
          {state.fieldErrors?.phone && (
            <p className="mt-1 text-sm text-red-600 font-semibold">{state.fieldErrors.phone}</p>
          )}
        </div>
      </div>

      {/* ── OPTIONAL: EXPANDABLE SPECIFICATIONS ACCORDION ── */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowMoreSpecs(!showMoreSpecs)}
          className="w-full flex items-center justify-between p-3 rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200/80 text-xs font-bold text-stone-700 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span>{showMoreSpecs ? "Hide optional details" : "+ Add thickness, finish and notes (optional)"}</span>
          </div>
          {showMoreSpecs ? (
            <ChevronUp className="h-4 w-4 text-stone-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-stone-400" />
          )}
        </button>

        {showMoreSpecs && (
          <div className="mt-3 space-y-3.5 p-3.5 sm:p-4 rounded-lg bg-stone-50/60 border border-stone-200/70 text-xs animate-in fade-in-50 duration-200">
            {/* Thickness & Finish */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-800">
                  Thickness
                </label>
                <select
                  name="thickness"
                  value={selectedThickness}
                  onChange={(e) => setSelectedThickness(e.target.value)}
                  className="w-full h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:border-brand-600"
                >
                  {THICKNESS_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-800">
                  Finish
                </label>
                <select
                  name="finish"
                  value={selectedFinish}
                  onChange={(e) => setSelectedFinish(e.target.value)}
                  className="w-full h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:border-brand-600"
                >
                  {FINISH_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Contact Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-800">
                  Your name
                </label>
                <input
                  type="text"
                  name="name"
                  defaultValue={effectiveUserName}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-stone-800">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  defaultValue={effectiveUserEmail}
                  placeholder="e.g. buyer@company.com"
                  className="w-full h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:border-brand-600"
                />
              </div>
            </div>

            {/* Company & Notes */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-800">
                Company (optional)
              </label>
              <input
                type="text"
                name="company_name"
                placeholder="e.g. Skyline Architecture"
                className="w-full h-11 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:border-brand-600 mb-2.5"
              />

              <label className="mb-1.5 block text-sm font-medium text-stone-800">
                Notes
              </label>
              <textarea
                name="project_notes"
                rows={2}
                placeholder="Sizes, bookmatching, edge profile, anything else suppliers should know"
                className="w-full rounded-lg border border-stone-300 bg-white p-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-brand-600"
              />
            </div>
          </div>
        )}
      </div>

      {/* Hidden inputs to preserve identity if not expanded */}
      {!showMoreSpecs && (
        <>
          <input type="hidden" name="thickness" value={selectedThickness} />
          <input type="hidden" name="finish" value={selectedFinish} />
          <input type="hidden" name="name" value={effectiveUserName || "Stone Buyer"} />
          <input type="hidden" name="email" value={effectiveUserEmail || ""} />
        </>
      )}

      {/* ── FAST SUBMISSION BUTTON ── */}
      <div className="pt-2 space-y-2">
        <button
          type="button"
          onClick={handlePrimaryButtonClick}
          disabled={isPending}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 text-base font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {isPending ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Sending…</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4 stroke-[2.2]" />
              <span>Get quotes</span>
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-2 text-sm text-stone-500 text-center font-medium">
          <Lock className="h-3 w-3 text-brand-700 stroke-[2.2]" />
          <span>Posting a requirement is free.</span>
        </div>
      </div>
    </form>
  );
}
