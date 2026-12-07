"use client";
import { useActionState, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitContactEnquiry, type ContactActionResult, type ContactField } from "@/features/auth/contact-actions";
import { trackGenerateLead } from "@/lib/analytics/gtag";

const initialState: ContactActionResult = { success: false };

function FieldError({ state, field }: { state: ContactActionResult; field: ContactField }) {
  const msg = state.fieldErrors?.[field];
  return msg ? <p className="mt-1.5 text-sm text-red-600">{msg}</p> : null;
}

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContactEnquiry, initialState);

  useEffect(() => {
    if (state.success) trackGenerateLead({ leadSource: "contact_form" });
  }, [state.success]);

  if (state.success) {
    return (
      <div className="surface-card flex min-h-[260px] flex-col items-center justify-center gap-3 p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-8 ring-brand-50/60">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="type-h3">Message sent</h2>
        <p className="max-w-xs text-sm text-stone-600">Our team will get back to you on the phone number or email you shared.</p>
      </div>
    );
  }

  return (
    <div className="surface-card p-6 sm:p-8">
      <h2 className="type-h3">Send us a message</h2>
      <p className="mt-1 text-sm text-stone-600">Share a phone number or email so we can reply.</p>

      {state.error ? (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-5 space-y-4" noValidate>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <div>
          <label htmlFor="contact-name" className="label-base">Name</label>
          <input id="contact-name" name="name" autoComplete="name" className="input-base" disabled={isPending} required />
          <FieldError state={state} field="name" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-phone" className="label-base">Mobile number</label>
            <input id="contact-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" className="input-base" disabled={isPending} />
            <FieldError state={state} field="phone" />
          </div>
          <div>
            <label htmlFor="contact-email" className="label-base">Email</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" className="input-base" disabled={isPending} />
            <FieldError state={state} field="email" />
          </div>
        </div>
        <div>
          <label htmlFor="contact-message" className="label-base">Message</label>
          <textarea id="contact-message" rows={4} name="message" placeholder="What can we help you with?" className="input-base" disabled={isPending} required />
          <FieldError state={state} field="message" />
        </div>
        <button type="submit" disabled={isPending} className="btn-primary btn-lg w-full">
          {isPending ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}
