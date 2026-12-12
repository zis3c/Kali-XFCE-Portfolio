/**
 * Next.js configuration.
 */

const nextConfig = {
  env: {
    NEXT_PUBLIC_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA ?? '',
  },
  reactStrictMode: true,
  compiler: {
    styledComponents: true,
  },
  images: {
    qualities: [75, 100],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Security headers set via next.config.js for all routes
  async headers() {
    const headers = [
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
    ];

    if (process.env.NODE_ENV === 'production') {
      headers.push({
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com",
          "img-src 'self' data:",
          "connect-src 'self' https://api.github.com https://fonts.googleapis.com https://fonts.gstatic.com",
          "worker-src 'self'",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; '),
      });
    }

    return [{ source: '/(.*)', headers }];
  },
  // Performance: enable gzip/brotli compression for all responses
  compress: true,
};

module.exports = nextConfig;
