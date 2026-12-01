type Env = { NEXT_PUBLIC_APP_VERSION?: string }

/** Where a request to the API comes from: the browser bundle or the Next server. */
export type ClientSurface = 'browser' | 'server'

const CLIENT_NAMES: Record<ClientSurface, string> = {
  browser: 'aldeia-dos-livros-web',
  server: 'aldeia-dos-livros-web-server',
}

/**
 * Headers that let Apollo Studio attribute each operation to a client and
 * version (client awareness). The version is fixed at build time.
 */
export function clientInfoHeaders(
  surface: ClientSurface,
  // Literal read so Next inlines the build-time value into both bundles.
  env: Env = { NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION },
): Record<string, string> {
  return {
    'apollographql-client-name': CLIENT_NAMES[surface],
    'apollographql-client-version': env.NEXT_PUBLIC_APP_VERSION?.trim() || 'dev',
  }
}
