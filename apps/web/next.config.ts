import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sqv/database", "@sqv/shared"],
};

export default nextConfig;

