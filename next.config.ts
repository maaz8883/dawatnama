import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Builds a self-contained server (.next/standalone/server.js) that cPanel's "Setup Node.js App" can run.
  output: "standalone",
  // The site uses no next/image, so skip the image optimiser (and its large native binaries on shared hosting).
  images: { unoptimized: true },
  // Site, guest pages and admin panel each have their own root layout, so unmatched URLs need a global 404.
  experimental: { globalNotFound: true },
};

export default nextConfig;
