const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Parent folders also have package-lock.json; pin tracing to this app.
  outputFileTracingRoot: path.join(__dirname),
  images: {
    formats: ["image/avif", "image/webp"],
    // Project screenshots are huge (up to 4000px PNG); cap what we ever serve.
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920, 2400],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "github.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "pbs.twimg.com" },
    ],
  },
  experimental: {
    optimizePackageImports: ["motion"],
  },
};

module.exports = nextConfig;
