import type { NextConfig } from "next";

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
