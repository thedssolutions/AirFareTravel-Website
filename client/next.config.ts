import type { NextConfig } from "next";

const cloudinaryCloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();

const nextConfig: NextConfig = {
  // Resolve dynamic SEO metadata before streaming HTML so tags remain inside <head>.
  htmlLimitedBots: /.+/,
  turbopack: {
    root: process.cwd(),
  },
  images: {
    // Allow Cloudinary delivery for migrated public assets and legacy images.
    remotePatterns: [
      { protocol: "https", hostname: "www.airfaretravelinfo.com" },
      { protocol: "https", hostname: "api.airfaretravelinfo.com" },
      ...(cloudinaryCloudName
        ? [{ protocol: "https" as const, hostname: "res.cloudinary.com", pathname: `/${cloudinaryCloudName}/image/upload/**` }]
        : []),
    ],
  },
  async rewrites() {
    return {
      beforeFiles: [
        ...(cloudinaryCloudName
          ? [{
            source: "/images/:path*",
            destination: `https://res.cloudinary.com/${cloudinaryCloudName}/image/upload/airfare-travel/client/images/:path*`,
          }]
          : []),
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://res.cloudinary.com https://flagcdn.com https://www.airfaretravelinfo.com https://api.airfaretravelinfo.com; font-src 'self' data:; connect-src 'self' https://res.cloudinary.com https://www.airfaretravelinfo.com https://airfaretravelinfo.com https://api.airfaretravelinfo.com; frame-src 'self' https://www.google.com https://maps.google.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/contactus", destination: "/contact-us", permanent: true },
      { source: "/cancellation-and-refunds", destination: "/contact-us", permanent: true },
      { source: "/japan-tour-package", destination: "/cheap-holiday-deals/japan-tour-package", permanent: true },
      { source: "/holidays/japan-tour-package", destination: "/cheap-holiday-deals/japan-tour-package", permanent: true },
      ...(cloudinaryCloudName
        ? [{
            source: "/blog-online-booking.jpg",
            destination: `https://res.cloudinary.com/${cloudinaryCloudName}/image/upload/airfare-travel/client/public/blog-online-booking.jpg`,
            permanent: true,
          }]
        : []),
      { source: "/packages", destination: "/cheap-holiday-deals", permanent: true },
      { source: "/flights", destination: "/flight-tickets-booking", permanent: true },
      { source: "/hotel-booking", destination: "/cheap-hotel-deals", permanent: true },
      { source: "/hotels", destination: "/cheap-hotel-deals", permanent: true },
      { source: "/visa", destination: "/visa-assistance-services", permanent: true },
      { source: "/holidays", destination: "/cheap-holiday-deals", permanent: true },
      { source: "/bus", destination: "/online-bus-ticket-booking", permanent: true },
      { source: "/cruise", destination: "/best-cruise-deals", permanent: true },
      { source: "/cabs", destination: "/cab-booking-services", permanent: true },
      { source: "/terms", destination: "/term-condition", permanent: true },
      { source: "/how-to-book-international-flights", destination: "/blogs/how-to-book-international-flights", permanent: true },
      { source: "/what-items-are-not-allowed-in-checked-luggage", destination: "/blogs/what-items-are-not-allowed-in-checked-luggage", permanent: true },
      { source: "/book-affordable-flights-from-usa-to-destinations-worldwide", destination: "/blogs/book-affordable-flights-from-usa-to-destinations-worldwide", permanent: true },
      { source: "/traveling-with-a-pet-on-a-flight", destination: "/blogs/traveling-with-a-pet-on-a-flight", permanent: true },
    ];
  },
};

export default nextConfig;
