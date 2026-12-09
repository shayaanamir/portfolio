import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  // The 3D scene logs its setup while developing; visitors don't need it
  compiler: { removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false },
  // A package-lock.json further up the disk made Next guess the wrong workspace root
  turbopack: { root: __dirname },
  async headers() {
    // Fonts, audio, the 3D model and its decoder never change in place, so browsers can
    // keep them. A week, not forever: replacing a file keeps its name.
    const longCache = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];
    return [
      { source: "/fonts/:path*", headers: longCache },
      { source: "/audio/:path*", headers: longCache },
      { source: "/models/:path*", headers: longCache },
      { source: "/draco/:path*", headers: longCache },
      { source: "/screenshots/:path*", headers: longCache },
    ];
  },
};

export default nextConfig;
