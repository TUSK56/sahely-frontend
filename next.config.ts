import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  images: {
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/proxy/:path*",
        destination: "https://sahely-backend.vercel.app/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;