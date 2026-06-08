import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // ESLint flat config (eslint v9) is incompatible with eslint-config-next's
    // CommonJS exports. Lint runs fine locally via `eslint`; skip it in CI builds.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
