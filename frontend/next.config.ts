import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* ── Performance ─────────────────────────────────── */
  reactStrictMode: true,
  compress: true,

  /* ── Images ──────────────────────────────────────── */
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
