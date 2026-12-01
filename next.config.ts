import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: the whole demo runs client-side, no server required.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
