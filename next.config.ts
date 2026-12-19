import type { NextConfig } from "next";

// ADR 0001: export estático; SEM basePath/assetPrefix (subcaminho desconhecido).
// A relativização dos assets acontece no pós-build (scripts/relativize-export.mjs).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
