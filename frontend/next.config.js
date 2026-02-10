/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  serverExternalPackages: ["pyodide"],
  images: {
    unoptimized: true
  },
  experimental: {
    // Note: allowedDevOrigins is not available in this version of Next.js
    // To address the cross-origin warning, you may need to upgrade to a newer version
    // or use a different approach for development
  },
  // Specify the root directory to avoid workspace warnings
  turbopack: {
    root: process.cwd()
  }
}

export default nextConfig