import type { NextConfig } from 'next'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import path from 'path'
import { assertPublicGraphqlUrl } from './src/lib/env'

const isProd = process.env.NODE_ENV === 'production'

// Build-time value: the CSP is fixed when the app is built.
function graphqlOrigin() {
  try {
    return new URL(process.env.NEXT_PUBLIC_GRAPHQL_URL ?? '').origin
  } catch {
    return null
  }
}

function buildCsp() {
  const origin = graphqlOrigin()
  const connect = ["'self'", origin, !isProd && 'ws:'].filter(Boolean).join(' ')
  return [
    "default-src 'self'",
    // shortcut: script-src allows 'unsafe-inline' (no nonce, keeps static rendering), upgrade to nonce CSP via proxy if pages go dynamic
    `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src ${connect}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ')
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname),
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: buildCsp() },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ...(isProd
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]
            : []),
        ],
      },
    ]
  },
}

// Only at build: the value is inlined into the bundle, so `next start` does not need it.
export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) assertPublicGraphqlUrl()
  return nextConfig
}
