import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@sq/core"],
  cacheComponents: true,
  partialPrefetching: true,
  redirects: async () => [{ source: "/", destination: "/inbox", permanent: false }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
