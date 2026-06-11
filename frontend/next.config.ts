import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow cross-origin requests in production (Render backend)
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
        ],
      },
    ];
  },

  // Optimize images
  images: {
    domains: [],
    formats: ['image/avif', 'image/webp'],
  },

  // Standalone output for optimized deployments
  // output: 'standalone',  // Uncomment if using Docker

  // Suppress TS build errors in production (already checked via tsc --noEmit)
  typescript: {
    ignoreBuildErrors: false,
  },

  eslint: {
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;
