const isDev = process.env.NODE_ENV !== "production";

// Baseline CSP
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://*.supabase.co https://rgmasamasslqintssyrh.supabase.co https://images.unsplash.com http://127.0.0.1:* http://localhost:*",
  "font-src 'self' data: blob: https://fonts.gstatic.com https://fonts.googleapis.com",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "frame-src 'self' https://*.supabase.co",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

/**
 * Public marketplace base URL. Mirrors getPortalBaseUrl("marketplace") in @stone/utils
 * (next.config cannot import TS). The buyer area (/buyer/*) is part of the marketplace app.
 */
function marketplaceBaseUrl() {
  const isProd = process.env.NODE_ENV === "production";
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "stonesdekho.com";
  const url = process.env.NEXT_PUBLIC_MARKETPLACE_URL || (isProd ? `https://${root}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  poweredByHeader: false,
  transpilePackages: [
    "@stone/auth",
    "@stone/database",
    "@stone/types",
    "@stone/ui",
    "@stone/utils",
    "@stone/validation",
  ],
  images: {
    // Vercel's image optimisation quota returns 402 once used up, which blanks images.
    // Images in public/ are pre-compressed; serve every image as-is.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "https", hostname: "rgmasamasslqintssyrh.supabase.co", pathname: "/**" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "http", hostname: "127.0.0.1", pathname: "/storage/v1/object/public/**" },
      { protocol: "http", hostname: "localhost", pathname: "/storage/v1/object/public/**" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "16mb",
    },
  },
  /**
   * Buyer pages (/buyer/*) are served by the public marketplace (www.stonesdekho.com/buyer/...).
   * Shared components (messaging, seller shell) link to /buyer/..., so forward those there.
   */
  async redirects() {
    return [
      { source: "/buyer", destination: `${marketplaceBaseUrl()}/buyer/dashboard`, permanent: false },
      { source: "/buyer/:path*", destination: `${marketplaceBaseUrl()}/buyer/:path*`, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/dashboard", destination: "/seller/dashboard" },
      { source: "/products/:path*", destination: "/seller/products/:path*" },
      { source: "/enquiries/:path*", destination: "/seller/enquiries/:path*" },
      { source: "/quotes/:path*", destination: "/seller/quotes/:path*" },
      { source: "/orders/:path*", destination: "/seller/orders/:path*" },
      { source: "/messages/:path*", destination: "/seller/messages/:path*" },
      { source: "/store/:path*", destination: "/seller/store/:path*" },
      { source: "/profile/:path*", destination: "/seller/profile/:path*" },
      { source: "/verification/:path*", destination: "/seller/verification/:path*" },
      { source: "/subscription/:path*", destination: "/seller/subscription/:path*" },
      { source: "/analytics/:path*", destination: "/seller/analytics/:path*" },
      { source: "/notifications/:path*", destination: "/seller/notifications/:path*" },
    ];
  },
};

export default nextConfig;

