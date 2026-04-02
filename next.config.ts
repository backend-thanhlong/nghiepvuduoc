import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    AUTH_URL: process.env.AUTH_URL,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '50mb', // Increased to handle large PDF files in base64
      allowedOrigins: ['nvdcantho.com', 'www.nvdcantho.com', 'localhost:3000'],
    },
  },
  images: {
    unoptimized: true, // Disable image optimization for static images
  },
  output: 'standalone',
  async headers() {
    return [
      {
        // Không cache HTML - đảm bảo trình duyệt luôn lấy trang mới nhất
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
