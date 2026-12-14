import type { NextConfig } from "next";

/**
 * Site tamamen statik olarak dışa aktarılır (`out/` klasörü).
 * Böylece mevcut PHP/Apache hosting dahil her sunucuya FTP ile yüklenebilir.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  devIndicators: false,
  reactStrictMode: true,
  images: { unoptimized: true },
  experimental: {
    globalNotFound: true,
  },
};

export default nextConfig;
