import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; vendored copies in customer projects do too.
  transpilePackages: ['@webscale/core'],
};

export default nextConfig;
