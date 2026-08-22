import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@lead/shared"],
  reactStrictMode: true
};

export default nextConfig;
