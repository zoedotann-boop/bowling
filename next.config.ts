import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

import { BLOB_HOST } from "./lib/images"
import { legacyRedirects } from "./lib/legacy-redirects"

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  outputFileTracingIncludes: {
    "/api/events/booking": [
      "./lib/invitations/assets/**/*",
      "./public/logo-*.png",
    ],
  },
  async redirects() {
    return legacyRedirects()
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: `*.${BLOB_HOST}` }],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
