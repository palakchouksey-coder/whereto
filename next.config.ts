import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "assets.simplotel.com" },
      { protocol: "https", hostname: "d31nz8gnrv0rol.cloudfront.net" },
      { protocol: "https", hostname: "www.royalorchidhotels.com" },
      { protocol: "https", hostname: "royalorchidhotels.com" },
      { protocol: "https", hostname: "dbcity.in" },
      { protocol: "https", hostname: "ptadesigns.in" },
      { protocol: "https", hostname: "amado.co.in" },
      { protocol: "https", hostname: "synques-cdn.s3.ap-south-1.amazonaws.com" },
      { protocol: "https", hostname: "img-cdn.publive.online" },
      { protocol: "https", hostname: "cdn.uengage.io" },
      { protocol: "https", hostname: "maps.googleapis.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
