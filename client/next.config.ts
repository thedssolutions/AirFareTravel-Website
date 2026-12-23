import type { NextConfig } from "next";

const cloudinaryCloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

const nextConfig: NextConfig = {
  images: {
    // Allow Cloudinary delivery for migrated public assets and legacy images.
    remotePatterns: [
      { protocol: "https", hostname: "www.airfaretravelinfo.com" },
      ...(cloudinaryCloudName
        ? [{ protocol: "https" as const, hostname: "res.cloudinary.com", pathname: `/${cloudinaryCloudName}/image/upload/**` }]
        : []),
    ],
  },
  async rewrites() {
    return cloudinaryCloudName
      ? {
          beforeFiles: [{
            source: "/images/:path*",
            destination: `https://res.cloudinary.com/${cloudinaryCloudName}/image/upload/airfare-travel/client/images/:path*`,
          }],
        }
      : [];
  },
  async redirects() {
    return [
      { source: "/packages", destination: "/holidays", permanent: true },
      { source: "/hotels", destination: "/hotel-booking", permanent: true },
      { source: "/terms", destination: "/term-condition", permanent: true },
    ];
  },
};

export default nextConfig;
