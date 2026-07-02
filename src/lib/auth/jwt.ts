export interface SessionPayload {
  sub: number
  email: string
  role: string
  entityType: string
  mustChangePassword?: boolean
  iat: number
  exp: number
}

export function decodeJwtPayload(token: string): SessionPayload | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')
    return JSON.parse(atob(padded)) as SessionPayload
  } catch {
    return null
  }
}

const HOME_BY_ENTITY: Record<string, string> = {
  user: '/minha-area',
  operator: '/operator',
}

/**
 * Picks the post-login landing page. A provisional password forces
 * /alterar-senha regardless of anything else; otherwise a `redirect` query
 * param wins unless it points to an area the entity cannot access (which
 * would bounce straight back to login).
 */
export function resolveLoginRedirect(
  entityType: string,
  redirect: string | null,
  mustChangePassword = false,
): string {
  if (mustChangePassword) return '/alterar-senha'
  const home = HOME_BY_ENTITY[entityType] ?? '/'
  if (!redirect) return home
  if (entityType !== 'operator' && redirect.startsWith('/operator')) return home
  if (entityType !== 'user' && redirect.startsWith('/minha-area')) return home
  return redirect
}
