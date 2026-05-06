import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@realmory/auth",
    "@realmory/config",
    "@realmory/db",
    "@realmory/domain",
    "@realmory/ui",
  ],
};

export default nextConfig;
