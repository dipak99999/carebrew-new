/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable static export (SSG)
  output: 'export',

  // Disable image optimization for static export
  images: {
    unoptimized: true,
  },

  // Trailing slashes for consistent URLs
  trailingSlash: true,

  // TypeScript and ESLint config
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: true, // Ignore ESLint errors during build
  },
}

export default nextConfig
