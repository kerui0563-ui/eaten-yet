import type { NextConfig } from "next";

/**
 * 静态导出，部署到 GitHub Pages：
 * - 所有数据在浏览器里实时向 Google Places API 获取（见 src/lib/places.ts）；
 * - NEXT_PUBLIC_BASE_PATH=/eaten-yet 时，网站位于 https://<用户名>.github.io/eaten-yet/
 */
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  poweredByHeader: false,
};

export default nextConfig;
