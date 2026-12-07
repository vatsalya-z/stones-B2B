/**
 * Demo catalogue switch.
 *
 * lib/db.ts ships a hand-written showcase catalogue (sample products and
 * sellers). Showing it to real visitors makes them think those listings and
 * suppliers exist, and lets them send enquiries to companies that are not on
 * the platform. It is therefore OFF by default and only for local demos:
 *
 *   NEXT_PUBLIC_ENABLE_DEMO_CATALOG=true
 *
 * Stone categories are real taxonomy (mirroring supabase/seed.sql) and are not
 * affected by this switch.
 */
export const DEMO_CATALOG_ENABLED = process.env.NEXT_PUBLIC_ENABLE_DEMO_CATALOG === "true";
