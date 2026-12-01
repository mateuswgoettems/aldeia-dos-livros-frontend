import type { NextRequest } from 'next/server'
import { resolveSiteUrl } from '@/lib/site'

type Env = { NEXT_PUBLIC_SITE_URL?: string }

/**
 * The origin the visitor's browser is on.
 *
 * Self-hosted behind a reverse proxy, `next start` builds `req.url` and
 * `req.nextUrl` from its own bind address (`https://localhost:3000`), not from
 * the Host the visitor used. Comparing a browser's Origin against that, or
 * redirecting to it, sends the visitor to their own machine. The configured
 * site URL is the address people actually use, so it wins when set; without it
 * (local work) the request's own origin is right.
 */
export function publicOrigin(
  req: NextRequest,
  // Literal read so Next inlines the build-time value into server bundles too.
  env: Env = { NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL },
): string {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!configured) return req.nextUrl.origin
  return new URL(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: configured })).origin
}
