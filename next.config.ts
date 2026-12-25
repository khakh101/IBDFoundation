import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // read from disk when a wallet card is made, a leaflet opened, a text reviewed, or a page made again after an approval
  outputFileTracingIncludes: { "/api/wallet/apple": ["./public/brand/wallet/*"], "/staff/**": ["./content/pages/**/*.md", "./src/components/tools/Bmi.tsx"], "/members/bmi": ["./src/components/tools/Bmi.tsx"], "/leaflets/**": ["./content/leaflets/pdf/**/*.pdf"], "/**": ["./content/pages/**/*.md"] },
  serverExternalPackages: ["passkit-generator"],
  // addresses that moved
  async redirects() {
    return [
      ["/membership", "/join"],
      ["/support/help-center", "/support/help-centre"],
      ["/support/caregivers-family", "/support/carers-family"],
      ["/support/communities", "/community/finding-people"],
      ["/support/patient-stories", "/community/stories"],
      ["/professionals/sign-in", "/sign-in"],
      ["/members/booklet", "/members/leaflets"],
      ...["for-my-patient", "clinical-guidance", "patient-education", "meetings"].map((p) => [`/professionals/${p}`, `/professionals/library/${p}`]),
    ].map(([source, destination]) => ({ source, destination, permanent: false }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
