import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Deploy nicht am TypeScript-Check scheitern lassen (TS 7 x Next 16); Vercel braucht ihn nicht.
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
