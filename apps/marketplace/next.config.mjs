const isDev = process.env.NODE_ENV !== "production";

// Baseline CSP
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://*.supabase.co https://rgmasamasslqintssyrh.supabase.co https://images.unsplash.com https://www.google-analytics.com https://www.googletagmanager.com http://127.0.0.1:* http://localhost:*",
  "font-src 'self' data: blob: https://fonts.gstatic.com https://fonts.googleapis.com",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com",
  "frame-src 'self' https://*.supabase.co https://www.googletagmanager.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // microphone=(self): the mobile header has voice search (Web Speech API) on our own origin.
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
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
  async rewrites() {
    const indexNowKey = process.env.INDEXNOW_API_KEY?.trim();
    if (!indexNowKey || !/^[a-zA-Z0-9-]{8,128}$/.test(indexNowKey)) {
      return [];
    }
    return [
      {
        source: `/${indexNowKey}.txt`,
        destination: "/api/seo/indexnow-key",
      },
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
};

export default nextConfig;

