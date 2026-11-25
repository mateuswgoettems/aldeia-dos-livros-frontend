/**
 * The auth routes call the API on behalf of whoever is using the site, so as
 * far as the API is concerned every visitor shares this server's address.
 * These headers hand it the visitor's own — with a shared secret, because an
 * address anyone could claim is worse than none at all.
 *
 * Without a secret nothing is sent: the API then limits by connection
 * address, which for these calls is this server. Production refuses to boot
 * without it (src/instrumentation.ts); this fallback is for local use. See
 * INTERNAL_PROXY_SECRET on both sides.
 *
 * The address comes only from a source we trust, by deploy:
 * - On Vercel (VERCEL set): the first entry of x-vercel-forwarded-for.
 * - Self-hosted: the TRUSTED_PROXY_HOPS-th entry from the right of
 *   x-forwarded-for; none if there are fewer entries.
 * - Otherwise no address is sent (the secret still is). x-real-ip is never used.
 */
export function visitorHeaders(req: Request): Record<string, string> {
  const secret = process.env.INTERNAL_PROXY_SECRET;
  if (!secret) return {};

  let visitor: string | undefined;
  if (process.env.VERCEL) {
    visitor = req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  } else {
    // No trusted proxy means every header is client-controlled, so send no IP.
    const hops = Number(process.env.TRUSTED_PROXY_HOPS);
    if (Number.isInteger(hops) && hops > 0) {
      const forwarded = req.headers.get("x-forwarded-for")?.split(",") ?? [];
      visitor = forwarded[forwarded.length - hops]?.trim();
    }
  }

  return visitor
    ? { "x-internal-secret": secret, "x-client-ip": visitor }
    : { "x-internal-secret": secret };
}
