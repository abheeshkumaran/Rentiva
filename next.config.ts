import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: {
      // up to 8 photos × 5 MB each, plus multipart overhead
      bodySizeLimit: "45mb",
    },
  },
};

export default nextConfig;
