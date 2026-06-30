import { cookies } from 'next/headers'

export interface SessionPayload {
  sub: number
  email: string
  role: string
  entityType: string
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

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value
  if (!token) return null
  return decodeJwtPayload(token)
}
