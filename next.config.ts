import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
    agentUpgrade: false,
  },
};

export default nextConfig;
