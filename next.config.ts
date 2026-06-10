import type { NextConfig } from "next";

const securityHeaders = [
  // Prevent MIME type sniffing
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Block clickjacking / framing by other sites
  { key: "X-Frame-Options", value: "DENY" },
  // Legacy XSS filter (still respected by some browsers)
  { key: "X-XSS-Protection", value: "1; mode=block" },
  // Limit referrer info sent to external sites
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disable unused browser features
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  // Content Security Policy
  // unsafe-inline required: Next.js injects inline scripts; Tailwind uses inline styles
  // fonts.gstatic.com / fonts.googleapis.com: Geist font (Google Fonts)
  // p.scdn.co: Spotify preview audio
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' fonts.gstatic.com",
      "connect-src 'self' fonts.googleapis.com",
      "media-src p.scdn.co blob:",
      "img-src 'self' data:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
