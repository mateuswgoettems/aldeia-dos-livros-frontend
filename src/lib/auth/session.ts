import { cookies } from 'next/headers'
import { decodeJwtPayload, SessionPayload } from './jwt'

// Re-exported so server-side callers keep a single import point; the JWT
// helpers live in ./jwt because client components cannot import this file
// (next/headers is server-only).
export { decodeJwtPayload }
export type { SessionPayload }

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value
  if (!token) return null
  return decodeJwtPayload(token)
}
