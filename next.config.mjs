/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Ensure server-side rendering is enabled (not static export)
  output: undefined, // Use default SSR, not 'export' or 'standalone'
}

export default nextConfig
