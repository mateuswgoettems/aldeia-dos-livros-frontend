import { z } from 'zod'

type Env = Record<string, string | undefined>

/** Fails fast on server boot when required production env is missing. */
export function assertProductionEnv(
  env: Env = process.env,
) {
  if (env.NODE_ENV === 'production' && !env.INTERNAL_PROXY_SECRET?.trim()) {
    throw new Error(
      'INTERNAL_PROXY_SECRET is required in production: it must match the API\'s value, ' +
        'otherwise the API rate-limits every visitor as a single caller.',
    )
  }
}

function validUrl(value: string | undefined, message: string): string {
  const parsed = z.url({ protocol: /^https?$/ }).safeParse(value)
  if (!parsed.success) throw new Error(message)
  return parsed.data
}

/** Where the server reaches the API. Empty values count as unset. */
export function graphqlServerUrl(
  // Literal reads so Next inlines the build-time NEXT_PUBLIC_ value into server bundles too.
  env: Env = {
    GRAPHQL_INTERNAL_URL: process.env.GRAPHQL_INTERNAL_URL,
    NEXT_PUBLIC_GRAPHQL_URL: process.env.NEXT_PUBLIC_GRAPHQL_URL,
  },
): string {
  return validUrl(
    env.GRAPHQL_INTERNAL_URL?.trim() || env.NEXT_PUBLIC_GRAPHQL_URL?.trim(),
    'No valid GraphQL URL: set GRAPHQL_INTERNAL_URL or NEXT_PUBLIC_GRAPHQL_URL to the API address ' +
      '(e.g. http://localhost:3000/graphql).',
  )
}

/** The browser's API address, inlined at build time. */
export function assertPublicGraphqlUrl(env: Env = process.env): string {
  return validUrl(
    env.NEXT_PUBLIC_GRAPHQL_URL?.trim(),
    'NEXT_PUBLIC_GRAPHQL_URL must be a valid URL at build time: it is inlined into the browser bundle ' +
      '(e.g. http://localhost:3000/graphql).',
  )
}
