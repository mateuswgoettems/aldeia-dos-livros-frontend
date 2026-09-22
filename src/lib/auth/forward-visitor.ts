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

  const forwardedFor = req.headers.get('x-forwarded-for')
  // Leftmost entry: the visitor. The rest are the proxies between them and
  // this server.
  const visitor =
    forwardedFor?.split(',')[0]?.trim() || req.headers.get('x-real-ip')?.trim()

  return visitor
    ? { 'x-internal-secret': secret, 'x-client-ip': visitor }
    : { 'x-internal-secret': secret }
}
