import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; vendored copies in customer projects do too.
  transpilePackages: ['@webscale/core', '@webscale/modules'],
  // Keep the Postgres driver out of the bundle.
  serverExternalPackages: ['pg'],
};

export default nextConfig;
