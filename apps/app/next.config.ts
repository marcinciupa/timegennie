import type { NextConfig } from "next";

// Next's inline bootstrap scripts need 'unsafe-inline' without per-request nonces.
// form-action stays open to https and localhost: OAuth consent redirects to the connecting app.
// Fonts are self-hosted (next/font). Google hosts appear only when GA4 is configured, and GA loads only after
// the visitor accepts analytics cookies (src/lib/consent.ts). The GA hosts follow Google's CSP guide for GA4, which
// sends hits to regional hosts (region1.google-analytics.com); only the script host is narrowed to www.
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
  "form-action 'self' https: http://localhost:* http://127.0.0.1:*",
].join("; ");

const nextConfig: NextConfig = {
  // the dev badge ("N" in a circle): every corner of the timeline holds a control now (the rows' box and the ruler's
  // controls at the bottom, the logo and the account at the top), so it is off (Marcin, 30.11.2026: move it where it
  // doesn't get in the way). A build or runtime error still opens Next's error overlay.
  devIndicators: false,
  output: "standalone",
  poweredByHeader: false,
  // Old addresses of the examples live on in search results and shared links.
  async redirects() {
    return MEDIA ? [{ source: "/examples/:path*", destination: `${MEDIA}/examples/:path*`, permanent: true }] : [];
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
};

export default nextConfig;
