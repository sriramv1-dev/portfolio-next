import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These were separate pages before the site became one page.
  redirects: async () => [
    { source: '/companies', destination: '/#journey', permanent: true },
    { source: '/skills', destination: '/#journey', permanent: true },
    { source: '/projects', destination: '/#projects', permanent: true },
    { source: '/contact', destination: '/#about', permanent: true },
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
