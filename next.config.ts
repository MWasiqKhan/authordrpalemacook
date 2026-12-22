import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // blog / announcement images are uploaded through Server Actions (Vercel allows 4.5 MB per request)
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
