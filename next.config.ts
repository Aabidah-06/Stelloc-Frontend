import type { NextConfig } from "next";

const configuredBackend = process.env.NEXT_PUBLIC_BACKEND_URL;

if (process.env.VERCEL_ENV === "production" && !configuredBackend) {
  throw new Error("NEXT_PUBLIC_BACKEND_URL must be set for a Vercel production build.");
}

function backendOrigin(url: string | undefined) {
  if (!url) return "http://127.0.0.1:3000";
  try { return new URL(url).origin; }
  catch { throw new Error("NEXT_PUBLIC_BACKEND_URL must be a complete URL, such as https://api.example.org."); }
}

const connectSource = backendOrigin(configuredBackend);
const securityHeaders = [
  { key: "Content-Security-Policy", value: `default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' ${connectSource}` },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() { return [{ source: "/(.*)", headers: securityHeaders }]; },
};

export default nextConfig;
