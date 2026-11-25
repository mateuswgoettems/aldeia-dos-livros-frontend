/** Fails fast on server boot when required production env is missing. */
export function assertProductionEnv(
  env: Record<string, string | undefined> = process.env,
) {
  if (env.NODE_ENV === 'production' && !env.INTERNAL_PROXY_SECRET?.trim()) {
    throw new Error(
      'INTERNAL_PROXY_SECRET is required in production: it must match the API\'s value, ' +
        'otherwise the API rate-limits every visitor as a single caller.',
    )
  }
}
