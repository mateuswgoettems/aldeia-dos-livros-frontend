/**
 * The auth routes call the API on behalf of whoever is using the site, so as
 * far as the API is concerned every visitor shares this server's address.
 * These headers hand it the visitor's own — with a shared secret, because an
 * address anyone could claim is worse than none at all.
 *
 * Without a secret nothing is sent: the API then limits by connection
 * address, which for these calls is this server. See INTERNAL_PROXY_SECRET
 * on both sides.
 */
export function visitorHeaders(req: Request): Record<string, string> {
  const secret = process.env.INTERNAL_PROXY_SECRET
  if (!secret) return {}

  // The RIGHTMOST entry, not the leftmost. Anyone can send an
  // X-Forwarded-For header; a platform that appends leaves the caller's own
  // text on the left, so trusting that lets a caller hand out a different
  // address per request and never reach any limit — with this server's secret
  // vouching for it. The last entry is the one the nearest proxy wrote.
  const forwarded = req.headers.get('x-forwarded-for')?.split(',') ?? []
  const nearestProxyEntry = forwarded.at(-1)?.trim()
  const visitor = nearestProxyEntry || req.headers.get('x-real-ip')?.trim()

  return visitor
    ? { 'x-internal-secret': secret, 'x-client-ip': visitor }
    : { 'x-internal-secret': secret }
}
