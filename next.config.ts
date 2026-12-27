import type { NextConfig } from "next";
import { resolveBasePath } from "./src/config/deployment";

const nextConfig: NextConfig = {
  // GitHub Pages only serves static files. `next build` writes the site to out/.
  output: "export",
  trailingSlash: true,
  // Resolved from GITHUB_REPOSITORY in Actions; override with NEXT_PUBLIC_BASE_PATH.
  basePath: resolveBasePath(process.env),
  images: {
    // The default Image Optimization API needs a Node.js server.
    unoptimized: true,
  },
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
