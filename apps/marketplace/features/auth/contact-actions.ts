"use server";
import { headers } from "next/headers";
import { SlidingWindowRateLimiter } from "@/lib/rate-limit";
import { saveSiteLead, siteLeadSchema } from "@/lib/site-leads";

const limiter = new SlidingWindowRateLimiter({ windowMs: 10 * 60 * 1000, maxRequests: 5 });

export type ContactField = "name" | "phone" | "email" | "message";

export type ContactActionResult = {
  success: boolean;
  error?: string;
  fieldErrors?: Partial<Record<ContactField, string>>;
};

export async function submitContactEnquiry(
  _prevState: ContactActionResult,
  formData: FormData,
): Promise<ContactActionResult> {
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!limiter.check(`contact:${ip}`, "ip").allowed) {
    return { success: false, error: "Too many messages. Please wait a few minutes and try again." };
  }

  const get = (k: string) => (formData.get(k) as string | null) ?? "";
  const message = get("message").trim();
  const input = {
    source: "contact_form" as const,
    intent: "other" as const,
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    message,
    pagePath: "/contact",
    website: get("website"),
  };

  // Show every problem at once, not one per submit.
  const fieldErrors: NonNullable<ContactActionResult["fieldErrors"]> = {};
  const parsed = siteLeadSchema.safeParse(input);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as ContactField;
      if (["name", "phone", "email", "message"].includes(key) && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
  }
  if (message.length < 10) fieldErrors.message = "Tell us a little more (at least 10 characters)";
  if (Object.keys(fieldErrors).length) {
    return { success: false, error: "Please check the highlighted fields.", fieldErrors };
  }

  const result = await saveSiteLead(input);

  if (!result.ok) {
    return { success: false, error: result.error, fieldErrors: result.fieldErrors as ContactActionResult["fieldErrors"] };
  }
  return { success: true };
}
