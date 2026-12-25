import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These were separate pages before the site became one page.
  redirects: async () => [
    { source: '/companies', destination: '/#experience', permanent: true },
    { source: '/skills', destination: '/#skills', permanent: true },
    { source: '/projects', destination: '/#projects', permanent: true },
    { source: '/contact', destination: '/#contact', permanent: true },
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
