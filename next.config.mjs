/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "www.cookwell.com" },
      { protocol: "https", hostname: "edamam-product-images.s3.amazonaws.com" },
    ],
  },
}

export default nextConfig
