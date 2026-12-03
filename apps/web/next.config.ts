import type { NextConfig } from "next";

// Next's inline bootstrap scripts need 'unsafe-inline' without per-request nonces.
// Fonts are self-hosted (next/font), so nothing loads from Google — unless GA4 is configured, and then only after the
// visitor accepts analytics cookies (src/consent.ts). The GA hosts follow Google's CSP guide for GA4, which sends hits to
// regional hosts (region1.google-analytics.com); only the script host is narrowed to www.
const GA = Boolean(process.env.NEXT_PUBLIC_GA_ID);
// Public example pictures and clips come from here in production. Empty on a dev machine, with npm run dev.
const MEDIA = process.env.NEXT_PUBLIC_MEDIA_URL ?? "";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${GA ? " https://www.googletagmanager.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  `img-src 'self' data: blob:${MEDIA && ` ${MEDIA}`}${GA ? " https://*.google-analytics.com https://*.googletagmanager.com" : ""}`,
  `media-src 'self' blob:${MEDIA && ` ${MEDIA}`}`,
  `connect-src 'self'${GA ? " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Old addresses of the examples live on in search results and shared links.
  async redirects() {
    // the first stop page moved to the decade-and-phrase address before launch (Marcin, 30.11.2026)
    const moved = [{ source: "/through-time/studio-glamour", destination: "/through-time/1930s-glamour-portrait", permanent: true }];
    return MEDIA ? [...moved, { source: "/examples/:path*", destination: `${MEDIA}/examples/:path*`, permanent: true }] : moved;
  },
  async headers() {
    if (process.env.NODE_ENV !== "production") return []; // the dev server needs eval and a websocket
    // pictures from public/ (Next sends them with max-age=0): a day fresh, a week served stale while it checks, since a
    // file may be replaced under the same name (picture review, 30.11.2026)
    const pictures = { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" };
    return [
      { source: "/:path*", headers: [{ key: "Content-Security-Policy", value: CSP }] },
      ...["/examples/:path*", "/promo/:path*", "/mascot/:path*", "/guides/:path*"].map((source) => ({ source, headers: [pictures] })),
    ];
  },
  // Legal texts are plain Markdown files (src/legal/docs/*.md), imported as strings.
  webpack(config) {
    config.module.rules.push({ test: /\.md$/, type: "asset/source" });
    return config;
  },
};

export default nextConfig;
