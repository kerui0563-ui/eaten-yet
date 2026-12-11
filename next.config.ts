import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 图片走 /api/photo 代理（隐藏 API Key），用原生 <img>，不经过 next/image 的服务端缓存。
  poweredByHeader: false,
};

export default nextConfig;
