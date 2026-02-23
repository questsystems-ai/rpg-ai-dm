/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdf-parse works natively in Node — no special webpack config needed.
  // If you later add client-side PDF rendering, you'd configure pdf.js here.
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse"],
  },
};

export default nextConfig;
