/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async redirects() {
    return [{ source: '/events/halloween', destination: '/', permanent: false }]
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
