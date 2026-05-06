import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@realmory/config", "@realmory/domain", "@realmory/ui"],
};

export default nextConfig;
