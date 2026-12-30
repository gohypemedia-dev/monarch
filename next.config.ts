import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    dangerouslyAllowSVG: true,
    // Already-optimized WebP assets in /public/spices; keep single output format
    // and long TTL so Vercel Hobby stays well within image optimization limits.
    formats: ["image/webp"],
    minimumCacheTTL: 2678400,
    qualities: [75, 95],
    localPatterns: [
      {
        pathname: "/**",
      },
      {
        pathname: "**",
      },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async headers() {
    const immutable = [
      {
        key: "Cache-Control",
        value: "public, max-age=31536000, immutable",
      },
    ];
    return [
      { source: "/spices/:path*", headers: immutable },
      { source: "/brand/:path*", headers: immutable },
      { source: "/:path*.mp4", headers: immutable },
      { source: "/favicon.ico", headers: immutable },
      { source: "/favicon.png", headers: immutable },
      { source: "/icon.png", headers: immutable },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
