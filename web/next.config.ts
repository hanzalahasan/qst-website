import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // course images and brochures are uploaded through Server Actions
    serverActions: { bodySizeLimit: "12mb" },
  },
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
