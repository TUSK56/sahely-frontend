const nextConfig: NextConfig = {
  images: {
    qualities: [75, 100],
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