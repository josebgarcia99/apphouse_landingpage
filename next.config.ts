import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.0.167",
    "192.168.0.*",
    "192.168.1.*",
    "desktop-jlqptpe",
    "desktop-jlqptpe.local",
  ],
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Formatos modernos para la fotografía editorial y los pósters del hero.
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
