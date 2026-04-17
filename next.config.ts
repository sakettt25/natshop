import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Amazon
      { protocol: "https", hostname: "m.media-amazon.com" },
      { protocol: "https", hostname: "images-na.ssl-images-amazon.com" },
      { protocol: "https", hostname: "**.amazon.com" },
      { protocol: "https", hostname: "**.amazon.in" },

      // Flipkart
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "**.flipkartcdn.com" },

      // Myntra
      { protocol: "https", hostname: "**.myntassets.com" },

      // Nykaa
      { protocol: "https", hostname: "**.nykaa.com" },

      // Ajio
      { protocol: "https", hostname: "**.ajiodcdn.com" },

      // Generic fallback for any HTTPS domain
      { protocol: "https", hostname: "**" },
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  experimental: {
    optimizePackageImports: ["@headlessui/react"],
  },
};

export default nextConfig;
