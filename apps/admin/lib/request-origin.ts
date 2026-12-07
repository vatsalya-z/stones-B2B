import "server-only";
import { headers } from "next/headers";
import { parseHost } from "@/lib/subdomains";

/**
 * Origin (scheme + host) of the app handling the current request, used to build
 * links in auth emails so each portal sends users back to itself.
 *
 * Only hosts we recognise (our root domains, *.localhost, Vercel previews) are
 * trusted; anything else falls back to NEXT_PUBLIC_SITE_URL. Supabase also checks
 * the final URL against its "Redirect URLs" allow-list.
 */
export async function getTrustedRequestOrigin(): Promise<string> {
  const h = await headers();
  const info = parseHost(h.get("x-forwarded-host") ?? h.get("host"));

  if (info.hostname && info.subdomain !== "unknown") {
    const proto = info.isLocal ? (h.get("x-forwarded-proto") ?? "http") : "https";
    return `${proto}://${info.hostname}${info.port ? `:${info.port}` : ""}`;
  }

  return (process.env.NEXT_PUBLIC_SITE_URL || "https://stonesdekho.com").replace(/\/+$/, "");
}
