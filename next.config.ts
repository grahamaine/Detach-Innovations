import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The steel supply page was removed; send old links to the products.
  async redirects() {
    return [{ source: '/steel', destination: '/products', permanent: true }];
  },
};

export default nextConfig;
