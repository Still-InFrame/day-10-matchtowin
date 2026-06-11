import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // StrictMode's dev double-mount force-loses the WebGL context, and the r3f canvas can
  // come back up on the dead context (symptom here: white canvas + "THREE.WebGLRenderer:
  // Context Lost" on every load). Disabling it is the standard r3f tradeoff.
  reactStrictMode: false,
  turbopack: {
    // Pin the workspace root so a stray package-lock.json in the home dir
    // doesn't get picked as the root (a known machine gotcha).
    root: __dirname,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
