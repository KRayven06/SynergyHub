import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // ✅ Enable Strict Mode to catch React anti-patterns and performance issues
  reactStrictMode: true,

  // 🚀 Optimize lucide-react imports for better tree-shaking
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },

  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;