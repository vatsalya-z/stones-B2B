import "server-only";
import { z } from "zod";
import { createAdminClient } from "@stone/database/admin";
import { after } from "next/server";
import { getPortalUrl } from "@stone/utils";
import { getSupabaseServerClient } from "@/lib/supabase";
import { dispatchTransactionalEmailIfConfigured } from "@/lib/email-notifications";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Indian mobile numbers: 10 digits starting 6-9, optional +91 / 0 prefix. */
export function normaliseIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const ten = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits.length === 11 && digits.startsWith("0") ? digits.slice(1) : digits;
  return /^[6-9]\d{9}$/.test(ten) ? `+91${ten}` : null;
}

export const siteLeadSchema = z
  .object({
    source: z.enum(["chatbot", "contact_form", "mobile_app"]),
    intent: z.enum(["buy", "sell", "support", "other"]).optional(),
    name: z.string().trim().min(2, "Enter your name").max(120),
    phone: optionalText(20),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(254)
      .optional()
      .transform((v) => (v ? v : undefined))
      .refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email"),
    city: optionalText(120),
    stone: optionalText(200),
    quantity: optionalText(120),
    message: optionalText(2000),
    pagePath: optionalText(500),
    /** Honeypot: real people leave this empty. */
    website: z.string().max(0).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.phone && !normaliseIndianPhone(v.phone)) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter a 10-digit mobile number" });
    }
    if (!v.phone && !v.email) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter a mobile number or email" });
    }
  });

export type SiteLeadInput = z.input<typeof siteLeadSchema>;

export type SaveSiteLeadResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Validates and stores a lead. Never reports success unless the row was written. */
export async function saveSiteLead(input: unknown): Promise<SaveSiteLeadResult> {
  const parsed = siteLeadSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const v = parsed.data;

  let userId: string | null = null;
  try {
    const server = await getSupabaseServerClient();
    const {
      data: { user },
    } = await server.auth.getUser();
    userId = user?.id ?? null;
  } catch {
    userId = null;
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("site_leads")
      .insert({
        source: v.source,
        intent: v.intent ?? null,
        name: v.name,
        phone: v.phone ? normaliseIndianPhone(v.phone) : null,
        email: v.email ?? null,
        city: v.city ?? null,
        stone: v.stone ?? null,
        quantity: v.quantity ?? null,
        message: v.message ?? null,
        page_path: v.pagePath ?? null,
        user_id: userId,
      })
      .select("id")
      .single();
    if (error || !data) {
      console.error("[site-leads] insert failed:", error?.message);
      return { ok: false, error: "We could not save your details. Please try again or reach us on WhatsApp." };
    }
    // Tell the team without making the visitor wait. Skipped when email is not configured.
    const alertTo = process.env.LEADS_ALERT_EMAIL?.trim();
    if (alertTo) {
      const source = { chatbot: "website chat", contact_form: "contact form", mobile_app: "mobile app" }[v.source];
      const lines = [
        `Name: ${v.name}`,
        v.phone ? `Phone: ${normaliseIndianPhone(v.phone)}` : null,
        v.email ? `Email: ${v.email}` : null,
        v.stone ? `Stone: ${v.stone}` : null,
        v.quantity ? `Quantity: ${v.quantity}` : null,
        v.city ? `City: ${v.city}` : null,
        v.message ? `Message: ${v.message}` : null,
      ].filter(Boolean);
      after(() =>
        dispatchTransactionalEmailIfConfigured({
          to: alertTo,
          subject: `New lead from the ${source}: ${v.name}${v.stone ? ` · ${v.stone}` : ""}`,
          heading: `New lead from the ${source}`,
          bodyText: lines.join("\n"),
          ctaLabel: "Open leads",
          ctaUrl: getPortalUrl("admin", "/admin/leads?status=new"),
        }).then(() => undefined),
      );
    }
    return { ok: true, id: data.id };
  } catch (err) {
    console.error("[site-leads] unexpected error:", err);
    return { ok: false, error: "We could not save your details. Please try again or reach us on WhatsApp." };
  }
}
