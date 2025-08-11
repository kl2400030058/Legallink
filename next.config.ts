
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/genkit/:path*',
        destination: 'http://127.0.0.1:4000/api/:path*',
      },
    ];
  },
  serverActions: {
    bodySizeLimit: '10mb',
    serverActions: true,
  },
};

export default nextConfig;
