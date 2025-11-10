import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @ts-expect-error turbo option not in NextConfig type but works at runtime
  turbo: false,
};

export default nextConfig;
