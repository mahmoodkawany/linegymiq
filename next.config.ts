import type { NextConfig } from "next";

const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://example.supabase.co");

/* رابط الموقع: المتغير إن وُجد، وإلا نطاق الإنتاج في Vercel (يتبع نطاقك الخاص تلقائياً) */
const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SITE_URL: site },
  images: {
    remotePatterns: [{ protocol: supabase.protocol.replace(":", "") as "http" | "https", hostname: supabase.hostname, port: supabase.port, pathname: "/storage/v1/object/public/media/**" }],
    dangerouslyAllowLocalIP: supabase.hostname === "localhost",
  },
  async redirects() { return [{ source: "/offers", destination: "/products?off=1", permanent: false }]; },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] }];
  },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};

export default nextConfig;
