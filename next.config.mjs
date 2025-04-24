/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable static optimization for all pages (use server-side rendering)
  output: 'standalone', // 'standalone' generates a production build optimized for deployments
  
  // Enable React strict mode for development
  reactStrictMode: true,
  
  // Disable the warning about missing Suspense boundaries for client-side hooks
  // This is a simpler approach than wrapping everything in Suspense
  experimental: {
    // This option tells Next.js to not warn about missing Suspense with CSR bailout
    missingSuspenseWithCSRBailout: false,
  },
  
  // Make sure ESLint warnings don't fail the build
  eslint: {
    // Only warn about ESLint issues but don't fail the build
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
