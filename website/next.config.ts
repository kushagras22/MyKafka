import type { NextConfig } from "next";

const config: NextConfig = {
  // The site lives inside the broker's repo, so pin the root to this folder.
  turbopack: { root: __dirname },
};

export default config;
