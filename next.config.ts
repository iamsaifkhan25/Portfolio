import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep links to the resume's previous filename working.
  async redirects() {
    return [{ source: "/Saif%20Resume.pdf", destination: "/Saif-Khan-Resume.pdf", permanent: true }];
  },
};

export default nextConfig;
