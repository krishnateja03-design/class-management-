import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@campusconnect/shared", "@campusconnect/backend"],
};

export default nextConfig;
