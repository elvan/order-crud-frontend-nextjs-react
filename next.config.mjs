/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable static optimization for all pages (use server-side rendering)
  output: 'standalone', // 'standalone' generates a production build optimized for deployments
  
  // Enable React strict mode for development
  reactStrictMode: true,
  
  // Configure dynamic page rendering
  experimental: {
    // Let Next.js decide the best rendering method for each page
    // instead of trying to statically generate all pages
    serverComponentsExternalPackages: [],
  },
};

export default nextConfig;
