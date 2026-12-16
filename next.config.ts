import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false, // teknoloji parmak izini azaltır (X-Powered-By başlığı)
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
        pathname: "/vi/**",
      },
    ],
  },
};

export default nextConfig;
