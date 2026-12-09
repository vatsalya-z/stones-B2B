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
      { source: "/dashboard", destination: "/admin/dashboard" },
      { source: "/users/:path*", destination: "/admin/users/:path*" },
      { source: "/buyers/:path*", destination: "/admin/buyers/:path*" },
      { source: "/sellers/:path*", destination: "/admin/sellers/:path*" },
      { source: "/products/:path*", destination: "/admin/products/:path*" },
      { source: "/categories/:path*", destination: "/admin/categories/:path*" },
      { source: "/enquiries/:path*", destination: "/admin/enquiries/:path*" },
      { source: "/quotes/:path*", destination: "/admin/quotes/:path*" },
      { source: "/orders/:path*", destination: "/admin/orders/:path*" },
      { source: "/subscriptions/:path*", destination: "/admin/subscriptions/:path*" },
      { source: "/reports/:path*", destination: "/admin/reports/:path*" },
      { source: "/audit/:path*", destination: "/admin/audit/:path*" },
      { source: "/settings/:path*", destination: "/admin/settings/:path*" },
    ];
  },
};

export default nextConfig;

