import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/vizcoso-rider",
  images: { unoptimized: true },
};

export default nextConfig;
