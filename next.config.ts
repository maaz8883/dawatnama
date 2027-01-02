import type { NextConfig } from "next";
import cardAssets from "./lib/card-assets.json";

const nextConfig: NextConfig = {
  // Builds a self-contained server (.next/standalone/server.js) that cPanel's "Setup Node.js App" can run.
  output: "standalone",
  // The site uses no next/image, so skip the image optimiser (and its large native binaries on shared hosting).
  images: { unoptimized: true },
  // Site, guest pages and admin panel each have their own root layout, so unmatched URLs need a global 404.
  experimental: {
    globalNotFound: true,
    // The checkout sends a receipt screenshot or PDF (up to 3 MB) with the order.
    serverActions: { bodySizeLimit: "4mb" },
  },
  // The ready-made cards in public/cards run in their own sandbox: no access to the site's cookies, logins or
  // pages, only to their own pictures and sounds (which therefore allow any origin).
  async headers() {
    return [
      // Every page: not to be shown inside another site's frame (clickjacking), no type guessing, and the full
      // address (with a guest's personal link) is not passed on to other sites.
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // Families' invitations, their photos and customers' own pages stay out of search engines.
      ...["/i/:path*", "/photo/:path*", "/dashboard/:path*", "/dashboard", "/login"].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
      {
        source: "/cards/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        source: "/cards/:slug/index.html",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-top-navigation-by-user-activation; frame-ancestors 'self'",
          },
          { key: "Cache-Control", value: "public, max-age=300, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
  // Many cards share one picture or song, stored once. A repeat is served straight from the kept copy, by the
  // host's router, with no redirect and no server function (app/cards/[slug]/[...path] remains as a fallback).
  async rewrites() {
    return Object.entries(cardAssets as Record<string, string>).map(([from, to]) => ({ source: `/cards/${from}`, destination: `/cards/${to}` }));
  },
  // Short addresses people type or share: they go to the right part of the homepage.
  async redirects() {
    return [
      { source: "/faq", destination: "/#faq", permanent: false },
      { source: "/pricing", destination: "/#pricing", permanent: false },
      { source: "/features", destination: "/#features", permanent: false },
      { source: "/design", destination: "/designs", permanent: false },
    ];
  },
};

export default nextConfig;
