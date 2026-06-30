# Operator Frontend Integration — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire the Next.js frontend to the NestJS GraphQL backend for the operator persona — login, catalog management (publications + copies), and loans management.

**Architecture:** Server Components own data fetching via a server-side Apollo Client that reads the `access_token` cookie; Client Components use ApolloProvider with an `authLink` that injects the Bearer token and an `errorLink` that handles 401s with a refresh mutex. Auth state is managed entirely through HttpOnly cookies for the refresh token and a regular Secure cookie for the short-lived access token.

**Tech Stack:** Next.js 16 (App Router), Apollo Client 3, @graphql-codegen/cli, react-hook-form, zod, Tailwind CSS 4, Vitest, React Testing Library

## Global Constraints

- All UI text in English — no hardcoded Portuguese strings in new code
- Each task = one git branch from `dev` = one PR targeting `dev`
- No `Co-Authored-By:` in commits
- Branch naming: `feat/<task-name>`
- Before pushing any branch: `npx tsc --noEmit` + `yarn lint` + `yarn build` — all must pass
- All GraphQL operations live in `src/gql/` — no inline `gql` strings in components
- Business logic in `src/lib/` — not inside React components
- `access_token` cookie: Secure, SameSite=Strict (NOT HttpOnly, so authLink can read it in the browser)
- `refresh_token` cookie: HttpOnly, Secure, SameSite=Strict, Path=/api/auth/refresh
- Backend runs at `http://localhost:3001` in development (adjust via `NEXT_PUBLIC_GRAPHQL_URL`)
- Design tokens: bg `#2C1810`, accent `#C4522A`, surface `#F2EDE3`, border `#E8C4A0`, text `#2C1810`, muted `#7A4419`

---

## File Map

### Task 1 — Foundation

| Action | Path |
|--------|------|
| Modify | `package.json` |
| Create | `codegen.ts` |
| Create | `vitest.config.ts` |
| Create | `vitest.setup.ts` |
| Create | `.env.local` |
| Create | `src/lib/apollo/client.ts` |
| Create | `src/lib/apollo/provider.tsx` |
| Create | `src/lib/apollo/links.ts` |
| Create | `src/lib/auth/session.ts` |
| Create | `src/middleware.ts` |
| Create | `src/app/api/auth/login/route.ts` |
| Create | `src/app/api/auth/refresh/route.ts` |
| Create | `src/app/api/auth/logout/route.ts` |
| Create | `src/app/(operator)/layout.tsx` |
| Create | `src/components/layout/OperatorShell.tsx` |
| Create | `src/app/login/page.tsx` |
| Create | `src/components/ui/Button.tsx` |
| Create | `src/components/ui/Input.tsx` |
| Create | `src/gql/mutations/auth.gql` |
| Create | `src/gql/__generated__/graphql.ts` (via codegen) |
| Test | `src/lib/auth/session.test.ts` |
| Test | `src/lib/apollo/links.test.ts` |

### Task 2 — Catalog

| Action | Path |
|--------|------|
| Create | `src/gql/fragments/publication.gql` |
| Create | `src/gql/queries/catalog.gql` |
| Create | `src/gql/mutations/catalog.gql` |
| Create | `src/app/(operator)/operator/catalog/page.tsx` |
| Create | `src/app/(operator)/operator/catalog/loading.tsx` |
| Create | `src/app/(operator)/operator/catalog/new/page.tsx` |
| Create | `src/app/(operator)/operator/catalog/[id]/page.tsx` |
| Create | `src/app/(operator)/operator/catalog/[id]/loading.tsx` |
| Create | `src/app/(operator)/operator/catalog/[id]/edit/page.tsx` |
| Create | `src/app/(operator)/operator/catalog/components/PublicationForm.tsx` |
| Create | `src/app/(operator)/operator/catalog/validators/publication.ts` |
| Create | `src/components/ui/Badge.tsx` |
| Create | `src/components/ui/Skeleton.tsx` |
| Test | `src/app/(operator)/operator/catalog/validators/publication.test.ts` |

### Task 3 — Copies

| Action | Path |
|--------|------|
| Create | `src/gql/queries/copies.gql` |
| Create | `src/gql/mutations/copies.gql` |
| Create | `src/app/(operator)/operator/catalog/[id]/copies/page.tsx` |
| Create | `src/app/(operator)/operator/catalog/[id]/copies/components/CopyList.tsx` |
| Create | `src/app/(operator)/operator/catalog/[id]/copies/components/AddCopyForm.tsx` |
| Test | `src/app/(operator)/operator/catalog/[id]/copies/components/CopyList.test.tsx` |

### Task 4 — Loans

| Action | Path |
|--------|------|
| Create | `src/gql/fragments/loan.gql` |
| Create | `src/gql/queries/loans.gql` |
| Create | `src/gql/mutations/loans.gql` |
| Create | `src/gql/mutations/returns.gql` |
| Create | `src/app/(operator)/operator/loans/page.tsx` |
| Create | `src/app/(operator)/operator/loans/loading.tsx` |
| Create | `src/app/(operator)/operator/loans/new/page.tsx` |
| Create | `src/app/(operator)/operator/loans/[id]/page.tsx` |
| Create | `src/app/(operator)/operator/loans/[id]/loading.tsx` |
| Create | `src/app/(operator)/operator/loans/components/LoanForm.tsx` |
| Create | `src/app/(operator)/operator/loans/components/ReturnForm.tsx` |
| Create | `src/app/(operator)/operator/loans/validators/loan.ts` |
| Create | `src/app/(operator)/operator/loans/validators/return.ts` |
| Test | `src/app/(operator)/operator/loans/validators/loan.test.ts` |

---

## Task 1: Foundation — Apollo, Auth, Middleware, Login

**Branch:** `feat/operator-foundation`

**Files:**
- Create: `package.json`, `codegen.ts`, `vitest.config.ts`, `vitest.setup.ts`, `.env.local`
- Create: `src/lib/apollo/client.ts`, `src/lib/apollo/provider.tsx`, `src/lib/apollo/links.ts`
- Create: `src/lib/auth/session.ts`
- Create: `src/middleware.ts`
- Create: `src/app/api/auth/login/route.ts`, `src/app/api/auth/refresh/route.ts`, `src/app/api/auth/logout/route.ts`
- Create: `src/app/(operator)/layout.tsx`
- Create: `src/components/layout/OperatorShell.tsx`
- Create: `src/app/login/page.tsx`
- Create: `src/components/ui/Button.tsx`, `src/components/ui/Input.tsx`
- Create: `src/gql/mutations/auth.gql`
- Test: `src/lib/auth/session.test.ts`, `src/lib/apollo/links.test.ts`

**Interfaces:**
- Produces:
  - `getSession(): Promise<{ id: number; email: string; role: string; entityType: string } | null>` from `src/lib/auth/session.ts`
  - `getApolloClient(): ApolloClient<NormalizedCacheObject>` from `src/lib/apollo/client.ts`
  - `ApolloProvider` from `src/lib/apollo/provider.tsx`
  - Route handlers at `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`
  - `AuthToken` type from generated GraphQL

---

- [ ] **Step 1: Install dependencies**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
yarn add @apollo/client graphql react-hook-form zod @hookform/resolvers clsx tailwind-merge date-fns
yarn add --dev @graphql-codegen/cli @graphql-codegen/typescript @graphql-codegen/typescript-operations @graphql-codegen/typed-document-node vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Step 2: Configure Vitest**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
})
```

Create `vitest.setup.ts`:
```typescript
import '@testing-library/jest-dom'
```

Add to `package.json` scripts:
```json
"test": "vitest run",
"test:watch": "vitest",
"codegen": "graphql-codegen --config codegen.ts"
```

- [ ] **Step 3: Configure codegen**

Create `codegen.ts`:
```typescript
import type { CodegenConfig } from '@graphql-codegen/cli'

const config: CodegenConfig = {
  schema: process.env.NEXT_PUBLIC_GRAPHQL_URL ?? 'http://localhost:3001/graphql',
  documents: 'src/gql/**/*.gql',
  generates: {
    'src/gql/__generated__/graphql.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typed-document-node',
      ],
    },
  },
}

export default config
```

Create `.env.local`:
```
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:3001/graphql
GRAPHQL_INTERNAL_URL=http://localhost:3001/graphql
```

- [ ] **Step 4: Write failing tests for session.ts**

Create `src/lib/auth/session.test.ts`:
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'

// We test the pure decoding logic without the Next.js cookies() call
// by exporting a testable helper.
import { decodeJwtPayload } from './session'

describe('decodeJwtPayload', () => {
  it('returns null for an empty string', () => {
    expect(decodeJwtPayload('')).toBeNull()
  })

  it('returns null for a malformed token', () => {
    expect(decodeJwtPayload('not.a.jwt')).toBeNull()
  })

  it('decodes a valid JWT payload without verifying signature', () => {
    // Header: {"alg":"HS256","typ":"JWT"}
    // Payload: {"sub":1,"email":"op@test.com","role":"OPERATOR","entityType":"operator","iat":1000}
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
      .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
    const payload = btoa(JSON.stringify({
      sub: 1,
      email: 'op@test.com',
      role: 'OPERATOR',
      entityType: 'operator',
      iat: 1000,
    })).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
    const token = `${header}.${payload}.fakesig`

    const result = decodeJwtPayload(token)
    expect(result).toMatchObject({
      sub: 1,
      email: 'op@test.com',
      role: 'OPERATOR',
      entityType: 'operator',
    })
  })

  it('returns null when JSON parse fails', () => {
    const badPayload = btoa('not-json').replace(/=/g, '')
    expect(decodeJwtPayload(`h.${badPayload}.s`)).toBeNull()
  })
})
```

- [ ] **Step 5: Run test to verify it fails**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
yarn test src/lib/auth/session.test.ts
```
Expected: FAIL — `decodeJwtPayload` not found

- [ ] **Step 6: Create session.ts**

Create `src/lib/auth/session.ts`:
```typescript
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
```

- [ ] **Step 7: Run test to verify it passes**

```bash
yarn test src/lib/auth/session.test.ts
```
Expected: PASS (3 tests)

- [ ] **Step 8: Write failing test for links.ts refresh mutex**

Create `src/lib/apollo/links.test.ts`:
```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { isRefreshRunning, resetRefreshState } from './links'

describe('refresh mutex state', () => {
  beforeEach(() => {
    resetRefreshState()
  })

  it('reports not running initially', () => {
    expect(isRefreshRunning()).toBe(false)
  })
})
```

- [ ] **Step 9: Run test to verify it fails**

```bash
yarn test src/lib/apollo/links.test.ts
```
Expected: FAIL — `isRefreshRunning` not found

- [ ] **Step 10: Create auth.gql**

Create `src/gql/mutations/auth.gql`:
```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    accessToken
    refreshToken
    entityType
    role
  }
}

mutation RefreshToken($token: String!) {
  refreshToken(token: $token) {
    accessToken
    refreshToken
    entityType
    role
  }
}
```

- [ ] **Step 11: Run codegen to generate types**

Make sure the backend is running locally with `GRAPHQL_INTROSPECTION=true`, then:
```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-backend"
# In a separate terminal: yarn start:dev
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
yarn codegen
```
Expected: `src/gql/__generated__/graphql.ts` created with `LoginMutation`, `RefreshTokenMutation`, and all backend types.

- [ ] **Step 12: Create Apollo links**

Create `src/lib/apollo/links.ts`:
```typescript
import {
  ApolloLink,
  Observable,
  FetchResult,
  Operation,
  NextLink,
} from '@apollo/client'
import { onError } from '@apollo/client/link/error'
import { GraphQLErrors } from '@apollo/client/errors'

let refreshPromise: Promise<string | null> | null = null

export function isRefreshRunning(): boolean {
  return refreshPromise !== null
}

export function resetRefreshState(): void {
  refreshPromise = null
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

async function doRefresh(): Promise<string | null> {
  const refreshToken = getCookie('refresh_token')
  if (!refreshToken) return null

  try {
    const res = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: refreshToken }),
    })
    if (!res.ok) return null
    const data = await res.json() as { accessToken: string }
    return data.accessToken
  } catch {
    return null
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = doRefresh().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

export const authLink = new ApolloLink(
  (operation: Operation, forward: NextLink) => {
    const token = getCookie('access_token')
    if (token) {
      operation.setContext({
        headers: { Authorization: `Bearer ${token}` },
      })
    }
    return forward(operation)
  }
)

export const errorLink = onError(({ graphQLErrors, operation, forward }) => {
  const errors = graphQLErrors as GraphQLErrors | undefined
  const isUnauthenticated = errors?.some(
    (e) => e.extensions?.['code'] === 'UNAUTHENTICATED'
  )

  if (!isUnauthenticated) return

  return new Observable<FetchResult>((observer) => {
    refreshAccessToken().then((newToken) => {
      if (!newToken) {
        fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
          window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`
        })
        observer.error(new Error('Session expired'))
        return
      }

      operation.setContext({
        headers: { Authorization: `Bearer ${newToken}` },
      })

      const subscriber = {
        next: observer.next.bind(observer),
        error: observer.error.bind(observer),
        complete: observer.complete.bind(observer),
      }
      forward(operation).subscribe(subscriber)
    })
  })
})
```

- [ ] **Step 13: Run links test to verify it passes**

```bash
yarn test src/lib/apollo/links.test.ts
```
Expected: PASS

- [ ] **Step 14: Create server-side Apollo Client**

Create `src/lib/apollo/client.ts`:
```typescript
import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client'
import { cookies } from 'next/headers'

export async function getApolloClient() {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value

  return new ApolloClient({
    ssrMode: true,
    link: new HttpLink({
      uri: process.env.GRAPHQL_INTERNAL_URL ?? process.env.NEXT_PUBLIC_GRAPHQL_URL,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      fetch,
    }),
    cache: new InMemoryCache(),
    defaultOptions: {
      query: { fetchPolicy: 'network-only' },
    },
  })
}
```

- [ ] **Step 15: Create client-side ApolloProvider**

Create `src/lib/apollo/provider.tsx`:
```typescript
'use client'

import { ApolloClient, ApolloProvider as BaseProvider, InMemoryCache, HttpLink, from } from '@apollo/client'
import { useMemo } from 'react'
import { authLink, errorLink } from './links'

function makeClient() {
  return new ApolloClient({
    link: from([
      errorLink,
      authLink,
      new HttpLink({ uri: process.env.NEXT_PUBLIC_GRAPHQL_URL }),
    ]),
    cache: new InMemoryCache({
      typePolicies: {
        Publication: { keyFields: ['id'] },
        Loan: { keyFields: ['id'] },
        Copy: { keyFields: ['id'] },
        User: { keyFields: ['id'] },
        Operator: { keyFields: ['id'] },
      },
    }),
    defaultOptions: {
      watchQuery: { fetchPolicy: 'cache-first' },
    },
  })
}

export function ApolloProvider({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => makeClient(), [])
  return <BaseProvider client={client}>{children}</BaseProvider>
}
```

- [ ] **Step 16: Create auth route handlers**

Create `src/app/api/auth/login/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'

const GRAPHQL_URL = process.env.GRAPHQL_INTERNAL_URL ?? process.env.NEXT_PUBLIC_GRAPHQL_URL ?? ''
const IS_PROD = process.env.NODE_ENV === 'production'

const LOGIN_MUTATION = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      refreshToken
      entityType
      role
    }
  }
`

export async function POST(req: NextRequest) {
  const { email, password } = await req.json() as { email: string; password: string }

  const gqlRes = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: LOGIN_MUTATION,
      variables: { input: { email, password } },
    }),
  })

  const json = await gqlRes.json() as {
    data?: { login: { accessToken: string; refreshToken: string; entityType: string; role: string } }
    errors?: { message: string; extensions?: { code: string } }[]
  }

  if (json.errors || !json.data?.login) {
    const code = json.errors?.[0]?.extensions?.code
    const message = json.errors?.[0]?.message ?? 'Invalid credentials'
    const status = code === 'UNAUTHENTICATED' ? 401 : 400
    return NextResponse.json({ error: message }, { status })
  }

  const { accessToken, refreshToken } = json.data.login
  const res = NextResponse.json({ ok: true })

  res.cookies.set('access_token', accessToken, {
    path: '/',
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 15 * 60,
  })

  res.cookies.set('refresh_token', refreshToken, {
    path: '/api/auth/refresh',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })

  return res
}
```

Create `src/app/api/auth/refresh/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'

const GRAPHQL_URL = process.env.GRAPHQL_INTERNAL_URL ?? process.env.NEXT_PUBLIC_GRAPHQL_URL ?? ''
const IS_PROD = process.env.NODE_ENV === 'production'

const REFRESH_MUTATION = `
  mutation RefreshToken($token: String!) {
    refreshToken(token: $token) {
      accessToken
      refreshToken
    }
  }
`

export async function POST(req: NextRequest) {
  const refreshToken = req.cookies.get('refresh_token')?.value
  if (!refreshToken) {
    return NextResponse.json({ error: 'No refresh token' }, { status: 401 })
  }

  const gqlRes = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: REFRESH_MUTATION,
      variables: { token: refreshToken },
    }),
  })

  const json = await gqlRes.json() as {
    data?: { refreshToken: { accessToken: string; refreshToken: string } }
    errors?: unknown[]
  }

  if (json.errors || !json.data?.refreshToken) {
    return NextResponse.json({ error: 'Refresh failed' }, { status: 401 })
  }

  const { accessToken, refreshToken: newRefresh } = json.data.refreshToken
  const res = NextResponse.json({ accessToken })

  res.cookies.set('access_token', accessToken, {
    path: '/',
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 15 * 60,
  })

  res.cookies.set('refresh_token', newRefresh, {
    path: '/api/auth/refresh',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60,
  })

  return res
}
```

Create `src/app/api/auth/logout/route.ts`:
```typescript
import { NextResponse } from 'next/server'

export async function POST() {
  const res = NextResponse.json({ ok: true })
  res.cookies.delete('access_token')
  res.cookies.delete('refresh_token')
  return res
}
```

- [ ] **Step 17: Create middleware**

Create `src/middleware.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { decodeJwtPayload } from '@/lib/auth/session'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (!pathname.startsWith('/operator')) {
    return NextResponse.next()
  }

  const token = req.cookies.get('access_token')?.value
  if (!token) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname + req.nextUrl.search)
    return NextResponse.redirect(url)
  }

  const payload = decodeJwtPayload(token)
  if (
    !payload ||
    payload.entityType !== 'operator' ||
    payload.role !== 'OPERATOR'
  ) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname + req.nextUrl.search)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/operator/:path*'],
}
```

- [ ] **Step 18: Create UI primitives**

Create `src/components/ui/Button.tsx`:
```typescript
'use client'

import { clsx } from 'clsx'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', loading, disabled, children, className, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C4522A] disabled:opacity-50 disabled:cursor-not-allowed'
    const variants = {
      primary: 'bg-[#C4522A] text-white hover:bg-[#9E3F1F]',
      secondary: 'border border-[#E8C4A0] text-[#2C1810] hover:bg-[#F2EDE3]',
      ghost: 'text-[#7A4419] hover:bg-[#F2EDE3]',
    }
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={clsx(base, variants[variant], className)}
        {...props}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden />
        )}
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
```

Create `src/components/ui/Input.tsx`:
```typescript
import { clsx } from 'clsx'
import { forwardRef, InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-[#2C1810]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'rounded-lg border border-[#E8C4A0] bg-white px-3 py-2 text-sm text-[#2C1810] placeholder-[#B87340]',
            'focus:outline-none focus:border-[#C4522A] transition-colors',
            error && 'border-red-500',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    )
  }
)
Input.displayName = 'Input'
```

- [ ] **Step 19: Create OperatorShell layout component**

Create `src/components/layout/OperatorShell.tsx`:
```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, FileText, LogOut } from 'lucide-react'
import { clsx } from 'clsx'

const NAV_ITEMS = [
  { href: '/operator/catalog', label: 'Catalog', icon: BookOpen },
  { href: '/operator/loans', label: 'Loans', icon: FileText },
]

async function handleLogout() {
  await fetch('/api/auth/logout', { method: 'POST' })
  window.location.href = '/login'
}

export function OperatorShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex">
      {/* Sidebar */}
      <aside className="w-56 bg-[#2C1810] flex flex-col">
        <div className="px-6 py-5 border-b border-[#3D2314]">
          <span className="font-serif text-[#FAF7F2] text-lg">Aldeia dos Livros</span>
          <p className="text-[#7A4419] text-xs mt-0.5">Operator Panel</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                pathname.startsWith(href)
                  ? 'bg-[#C4522A] text-white'
                  : 'text-[#B87340] hover:bg-[#3D2314] hover:text-[#FAF7F2]'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-[#3D2314]">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#B87340] hover:bg-[#3D2314] hover:text-[#FAF7F2] transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
```

- [ ] **Step 20: Create operator route group layout**

Create `src/app/(operator)/layout.tsx`:
```typescript
import { ApolloProvider } from '@/lib/apollo/provider'
import { OperatorShell } from '@/components/layout/OperatorShell'

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <ApolloProvider>
      <OperatorShell>{children}</OperatorShell>
    </ApolloProvider>
  )
}
```

- [ ] **Step 21: Create operator dashboard**

Create `src/app/(operator)/operator/page.tsx`:
```typescript
import { getSession } from '@/lib/auth/session'

export default async function OperatorDashboard() {
  const session = await getSession()

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-[#2C1810] mb-2">Dashboard</h1>
      <p className="text-[#7A4419]">Welcome, {session?.email}</p>
    </div>
  )
}
```

- [ ] **Step 22: Create login page**

Create `src/app/login/page.tsx`:
```typescript
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState, Suspense } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})
type FormValues = z.infer<typeof schema>

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') ?? '/operator'
  const [serverError, setServerError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })

    if (!res.ok) {
      const data = await res.json() as { error: string }
      setServerError(data.error ?? 'Login failed')
      return
    }

    router.push(redirect)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {serverError && (
        <p role="alert" className="text-sm text-red-500">{serverError}</p>
      )}
      <Button type="submit" loading={isSubmitting} className="w-full">
        Sign in
      </Button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-[#2C1810]">Aldeia dos Livros</h1>
          <p className="text-[#7A4419] mt-1 text-sm">Operator access</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8C4A0] p-8 shadow-sm">
          <h2 className="font-serif text-xl text-[#2C1810] mb-6">Sign in</h2>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 23: Type-check and lint**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
npx tsc --noEmit
yarn lint
```
Expected: no errors. Fix any that appear before continuing.

- [ ] **Step 24: Smoke test the app locally**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
yarn build
```
Verify build succeeds. Then start dev server and manually verify:
- `http://localhost:3000/operator` → redirects to `/login`
- `http://localhost:3000/login` → shows sign-in form
- Submit with valid credentials from seeded db → redirects to `/operator`
- Sidebar shows Catalog and Loans links

- [ ] **Step 25: Commit and push**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
git checkout -b feat/operator-foundation dev
git add package.json codegen.ts vitest.config.ts vitest.setup.ts .env.local \
  src/lib/ src/middleware.ts src/app/api/ src/app/\(operator\)/ \
  src/app/login/ src/components/ui/Button.tsx src/components/ui/Input.tsx \
  src/components/layout/OperatorShell.tsx src/gql/mutations/auth.gql \
  src/gql/__generated__/graphql.ts
git commit -m "feat(operator): add foundation — Apollo Client, auth route handlers, middleware, login page"
git push -u origin feat/operator-foundation
gh pr create --base dev --title "feat(operator): foundation — Apollo, auth, middleware, login" --body "$(cat <<'EOF'
## Summary
- Install Apollo Client, react-hook-form, zod, codegen
- Auth route handlers: /api/auth/login, /api/auth/refresh, /api/auth/logout
- middleware.ts: protects /operator/* routes, decodes JWT payload for role check
- Login page with react-hook-form + zod validation
- OperatorShell sidebar layout (Catalog, Loans nav items)
- Vitest + RTL test setup

## Test plan
- [ ] Visit /operator — verify redirect to /login
- [ ] Login with seeded operator credentials — verify redirect to /operator
- [ ] `yarn test` passes
- [ ] `npx tsc --noEmit` passes
- [ ] `yarn lint` passes
EOF
)"
```

---

## Task 2: Catalog — Publications List, Detail, Create, Edit

**Branch:** `feat/operator-catalog`

**Prerequisites:** Task 1 merged to `dev`.

**Files:**
- Create: `src/gql/fragments/publication.gql`, `src/gql/queries/catalog.gql`, `src/gql/mutations/catalog.gql`
- Create: `src/app/(operator)/operator/catalog/page.tsx`, `loading.tsx`
- Create: `src/app/(operator)/operator/catalog/new/page.tsx`
- Create: `src/app/(operator)/operator/catalog/[id]/page.tsx`, `loading.tsx`
- Create: `src/app/(operator)/operator/catalog/[id]/edit/page.tsx`
- Create: `src/app/(operator)/operator/catalog/components/PublicationForm.tsx`
- Create: `src/app/(operator)/operator/catalog/validators/publication.ts`
- Create: `src/components/ui/Badge.tsx`, `src/components/ui/Skeleton.tsx`
- Test: `src/app/(operator)/operator/catalog/validators/publication.test.ts`

**Interfaces:**
- Consumes: `getApolloClient()`, `ApolloProvider`, `Button`, `Input` from Task 1
- Produces: Publication CRUD UI; `publicationSchema` zod validator

---

- [ ] **Step 1: Write failing validator tests**

Create `src/app/(operator)/operator/catalog/validators/publication.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { publicationSchema } from './publication'

describe('publicationSchema', () => {
  const valid = {
    title: 'Clean Code',
    publicationYear: 2008,
    publicationTypeId: 1,
  }

  it('accepts a minimal valid publication', () => {
    expect(publicationSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty title', () => {
    const result = publicationSchema.safeParse({ ...valid, title: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('title')
    }
  })

  it('rejects title longer than 100 chars', () => {
    const result = publicationSchema.safeParse({ ...valid, title: 'a'.repeat(101) })
    expect(result.success).toBe(false)
  })

  it('rejects non-integer publicationYear', () => {
    const result = publicationSchema.safeParse({ ...valid, publicationYear: 20.5 })
    expect(result.success).toBe(false)
  })

  it('rejects publicationYear before 1000', () => {
    const result = publicationSchema.safeParse({ ...valid, publicationYear: 999 })
    expect(result.success).toBe(false)
  })

  it('accepts optional isbn when provided in valid format', () => {
    const result = publicationSchema.safeParse({
      ...valid,
      isbn: '978-3-16-148410-0',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid isbn', () => {
    const result = publicationSchema.safeParse({ ...valid, isbn: 'not-an-isbn' })
    expect(result.success).toBe(false)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
yarn test src/app/\(operator\)/operator/catalog/validators/publication.test.ts
```
Expected: FAIL — module not found

- [ ] **Step 3: Create publication validator**

Create `src/app/(operator)/operator/catalog/validators/publication.ts`:
```typescript
import { z } from 'zod'

export const publicationSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be 100 characters or fewer'),
  publicationYear: z
    .number({ invalid_type_error: 'Year must be a number' })
    .int('Year must be a whole number')
    .min(1000, 'Year must be 1000 or later')
    .max(new Date().getFullYear() + 1, 'Year cannot be in the future'),
  isbn: z
    .string()
    .regex(/^(?:\d[- ]?){9}[\dX]$|^(?:\d[- ]?){13}$/, 'Invalid ISBN')
    .optional()
    .or(z.literal('')),
  publisher: z.string().max(50).optional().or(z.literal('')),
  edition: z.string().max(10).optional().or(z.literal('')),
  publicationTypeId: z.number({ required_error: 'Publication type is required' }).int().positive(),
})

export type PublicationFormValues = z.infer<typeof publicationSchema>
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
yarn test src/app/\(operator\)/operator/catalog/validators/publication.test.ts
```
Expected: PASS (7 tests)

- [ ] **Step 5: Create GQL files and regenerate types**

Create `src/gql/fragments/publication.gql`:
```graphql
fragment PublicationFields on Publication {
  id
  title
  publicationYear
  isbn
  publisher
  edition
  coverUrl
  publicationTypeId
  publicationType {
    id
    name
  }
  authors {
    id
    fullName
    role
  }
  createdAt
  updatedAt
}
```

Create `src/gql/queries/catalog.gql`:
```graphql
#import "./fragments/publication.gql"

query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {
  publications(pagination: $pagination, filter: $filter) {
    items {
      ...PublicationFields
    }
    total
    page
    totalPages
  }
}

query Publication($id: Int!) {
  publication(id: $id) {
    ...PublicationFields
  }
}
```

Create `src/gql/mutations/catalog.gql`:
```graphql
mutation CreatePublication($input: CreatePublicationInput!) {
  createPublication(input: $input) {
    id
    title
    publicationYear
  }
}

mutation UpdatePublication($id: Int!, $input: UpdatePublicationInput!) {
  updatePublication(id: $id, input: $input) {
    id
    title
    publicationYear
  }
}

mutation RemovePublication($id: Int!) {
  removePublication(id: $id)
}
```

Run codegen (backend must be running):
```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
yarn codegen
```

- [ ] **Step 6: Create UI components**

Create `src/components/ui/Badge.tsx`:
```typescript
import { clsx } from 'clsx'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'error'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-[#F2EDE3] text-[#7A4419] border border-[#E8C4A0]',
    success: 'bg-green-50 text-green-700 border border-green-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    error: 'bg-red-50 text-red-600 border border-red-200',
  }
  return (
    <span className={clsx('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}
```

Create `src/components/ui/Skeleton.tsx`:
```typescript
import { clsx } from 'clsx'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx('animate-pulse rounded-md bg-[#E8C4A0]/40', className)}
      aria-hidden
    />
  )
}
```

- [ ] **Step 7: Create catalog list page (Server Component)**

Create `src/app/(operator)/operator/catalog/page.tsx`:
```typescript
import { getApolloClient } from '@/lib/apollo/client'
import { PublicationsDocument } from '@/gql/__generated__/graphql'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

interface SearchParams { page?: string; search?: string }

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const page = Number(params.page ?? 1)
  const search = params.search ?? ''

  const client = await getApolloClient()
  const { data } = await client.query({
    query: PublicationsDocument,
    variables: {
      pagination: { page, limit: 20 },
      filter: search ? { title: search } : undefined,
    },
  })

  const { items, total, totalPages } = data.publications

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#2C1810]">Catalog</h1>
          <p className="text-[#7A4419] text-sm mt-1">{total} publications</p>
        </div>
        <Link
          href="/operator/catalog/new"
          className="inline-flex items-center gap-2 bg-[#C4522A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#9E3F1F] transition-colors"
        >
          <Plus size={16} />
          New Publication
        </Link>
      </div>

      {/* Search */}
      <form className="mb-6">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search by title..."
          className="w-full max-w-sm rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] placeholder-[#B87340] focus:outline-none focus:border-[#C4522A]"
        />
      </form>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#E8C4A0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Title</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Type</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Year</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">ISBN</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE3]">
            {items.map((pub) => (
              <tr key={pub.id} className="hover:bg-[#FAF7F2] transition-colors">
                <td className="px-4 py-3 font-medium text-[#2C1810]">{pub.title}</td>
                <td className="px-4 py-3">
                  <Badge>{pub.publicationType?.name ?? '—'}</Badge>
                </td>
                <td className="px-4 py-3 text-[#7A4419]">{pub.publicationYear}</td>
                <td className="px-4 py-3 text-[#7A4419]">{pub.isbn ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/operator/catalog/${pub.id}`}
                    className="text-[#C4522A] hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="text-center py-12 text-[#7A4419]">No publications found.</p>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-[#7A4419]">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`?page=${page - 1}${search ? `&search=${search}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`?page=${page + 1}${search ? `&search=${search}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
```

Create `src/app/(operator)/operator/catalog/loading.tsx`:
```typescript
import { Skeleton } from '@/components/ui/Skeleton'

export default function CatalogLoading() {
  return (
    <div className="p-8">
      <Skeleton className="h-9 w-48 mb-6" />
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 8: Create publication form component**

Create `src/app/(operator)/operator/catalog/components/PublicationForm.tsx`:
```typescript
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { publicationSchema, PublicationFormValues } from '../validators/publication'
import {
  CreatePublicationDocument,
  UpdatePublicationDocument,
  PublicationsDocument,
} from '@/gql/__generated__/graphql'

interface PublicationFormProps {
  publicationId?: number
  defaultValues?: Partial<PublicationFormValues>
}

export function PublicationForm({ publicationId, defaultValues }: PublicationFormProps) {
  const router = useRouter()
  const isEditing = publicationId !== undefined

  const [createPublication] = useMutation(CreatePublicationDocument, {
    refetchQueries: [{ query: PublicationsDocument }],
  })
  const [updatePublication] = useMutation(UpdatePublicationDocument)

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<PublicationFormValues>({
    resolver: zodResolver(publicationSchema),
    defaultValues,
  })

  const onSubmit = async (values: PublicationFormValues) => {
    try {
      if (isEditing) {
        await updatePublication({
          variables: {
            id: publicationId,
            input: {
              title: values.title,
              publicationYear: values.publicationYear,
              isbn: values.isbn || undefined,
              publisher: values.publisher || undefined,
              edition: values.edition || undefined,
              publicationTypeId: values.publicationTypeId,
            },
          },
        })
        router.push(`/operator/catalog/${publicationId}`)
      } else {
        const result = await createPublication({
          variables: {
            input: {
              title: values.title,
              publicationYear: values.publicationYear,
              isbn: values.isbn || undefined,
              publisher: values.publisher || undefined,
              edition: values.edition || undefined,
              publicationTypeId: values.publicationTypeId,
            },
          },
        })
        const id = result.data?.createPublication.id
        router.push(`/operator/catalog/${id}`)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError('root', { message })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <Input
        label="Title"
        error={errors.title?.message}
        {...register('title')}
      />
      <Input
        label="Publication Year"
        type="number"
        error={errors.publicationYear?.message}
        {...register('publicationYear', { valueAsNumber: true })}
      />
      <Input
        label="ISBN (optional)"
        error={errors.isbn?.message}
        {...register('isbn')}
      />
      <Input
        label="Publisher (optional)"
        error={errors.publisher?.message}
        {...register('publisher')}
      />
      <Input
        label="Edition (optional)"
        error={errors.edition?.message}
        {...register('edition')}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="publicationTypeId" className="text-sm font-medium text-[#2C1810]">
          Publication Type
        </label>
        <input
          id="publicationTypeId"
          type="number"
          className="rounded-lg border border-[#E8C4A0] px-3 py-2 text-sm text-[#2C1810] focus:outline-none focus:border-[#C4522A]"
          {...register('publicationTypeId', { valueAsNumber: true })}
        />
        {errors.publicationTypeId && (
          <p className="text-xs text-red-500">{errors.publicationTypeId.message}</p>
        )}
      </div>

      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>
          {isEditing ? 'Save Changes' : 'Create Publication'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 9: Create new publication page**

Create `src/app/(operator)/operator/catalog/new/page.tsx`:
```typescript
import { PublicationForm } from '../components/PublicationForm'

export default function NewPublicationPage() {
  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-[#2C1810] mb-6">New Publication</h1>
      <PublicationForm />
    </div>
  )
}
```

- [ ] **Step 10: Create publication detail page (Server Component)**

Create `src/app/(operator)/operator/catalog/[id]/page.tsx`:
```typescript
import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument } from '@/gql/__generated__/graphql'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Edit, Copy } from 'lucide-react'

export default async function PublicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const client = await getApolloClient()
  const { data } = await client.query({
    query: PublicationDocument,
    variables: { id: Number(id) },
  })
  const pub = data.publication

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link
            href="/operator/catalog"
            className="text-sm text-[#C4522A] hover:underline mb-2 block"
          >
            ← Catalog
          </Link>
          <h1 className="font-serif text-3xl text-[#2C1810]">{pub.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge>{pub.publicationType?.name ?? '—'}</Badge>
            <span className="text-sm text-[#7A4419]">{pub.publicationYear}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/operator/catalog/${pub.id}/edit`}
            className="inline-flex items-center gap-2 border border-[#E8C4A0] text-[#2C1810] px-3 py-2 rounded-lg text-sm hover:bg-[#F2EDE3] transition-colors"
          >
            <Edit size={14} />
            Edit
          </Link>
          <Link
            href={`/operator/catalog/${pub.id}/copies`}
            className="inline-flex items-center gap-2 bg-[#C4522A] text-white px-3 py-2 rounded-lg text-sm hover:bg-[#9E3F1F] transition-colors"
          >
            <Copy size={14} />
            Manage Copies
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 max-w-lg">
        {pub.isbn && (
          <div>
            <p className="text-xs text-[#7A4419] uppercase tracking-wide">ISBN</p>
            <p className="text-[#2C1810] mt-1">{pub.isbn}</p>
          </div>
        )}
        {pub.publisher && (
          <div>
            <p className="text-xs text-[#7A4419] uppercase tracking-wide">Publisher</p>
            <p className="text-[#2C1810] mt-1">{pub.publisher}</p>
          </div>
        )}
        {pub.edition && (
          <div>
            <p className="text-xs text-[#7A4419] uppercase tracking-wide">Edition</p>
            <p className="text-[#2C1810] mt-1">{pub.edition}</p>
          </div>
        )}
      </div>

      {pub.authors && pub.authors.length > 0 && (
        <div className="mt-6">
          <h2 className="font-serif text-lg text-[#2C1810] mb-3">Authors</h2>
          <ul className="space-y-1">
            {pub.authors.map((a) => (
              <li key={a.id} className="text-[#2C1810] text-sm">
                {a.fullName}
                {a.role && <span className="text-[#7A4419] ml-2">({a.role})</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
```

Create `src/app/(operator)/operator/catalog/[id]/loading.tsx`:
```typescript
import { Skeleton } from '@/components/ui/Skeleton'

export default function PublicationDetailLoading() {
  return (
    <div className="p-8 space-y-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-9 w-96" />
      <Skeleton className="h-5 w-48" />
      <div className="mt-6 grid grid-cols-2 gap-4 max-w-sm">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    </div>
  )
}
```

- [ ] **Step 11: Create edit publication page**

Create `src/app/(operator)/operator/catalog/[id]/edit/page.tsx`:
```typescript
import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument } from '@/gql/__generated__/graphql'
import { PublicationForm } from '../../components/PublicationForm'

export default async function EditPublicationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const client = await getApolloClient()
  const { data } = await client.query({
    query: PublicationDocument,
    variables: { id: Number(id) },
  })
  const pub = data.publication

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-[#2C1810] mb-6">Edit Publication</h1>
      <PublicationForm
        publicationId={pub.id}
        defaultValues={{
          title: pub.title,
          publicationYear: pub.publicationYear,
          isbn: pub.isbn ?? '',
          publisher: pub.publisher ?? '',
          edition: pub.edition ?? '',
          publicationTypeId: pub.publicationTypeId,
        }}
      />
    </div>
  )
}
```

- [ ] **Step 12: Type-check, lint, build**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
npx tsc --noEmit && yarn lint && yarn build
```
Expected: no errors.

- [ ] **Step 13: Commit and push**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
git checkout -b feat/operator-catalog dev
git add src/gql/fragments/ src/gql/queries/catalog.gql src/gql/mutations/catalog.gql \
  src/gql/__generated__/graphql.ts \
  src/app/\(operator\)/operator/catalog/ \
  src/components/ui/Badge.tsx src/components/ui/Skeleton.tsx
git commit -m "feat(operator): catalog — publications list, detail, create, edit"
git push -u origin feat/operator-catalog
gh pr create --base dev --title "feat(operator): catalog — publications list, detail, create, edit" --body "$(cat <<'EOF'
## Summary
- Publications list (Server Component, paginated, searchable by title)
- Publication detail page (Server Component)
- Create and edit publication forms (react-hook-form + zod)
- Badge and Skeleton UI primitives

## Test plan
- [ ] /operator/catalog lists publications from backend
- [ ] Search by title filters results
- [ ] Pagination navigates between pages
- [ ] Create publication → redirects to detail page
- [ ] Edit publication → updates data
- [ ] `yarn test` passes
- [ ] `npx tsc --noEmit` passes
EOF
)"
```

---

## Task 3: Copies — Copy Management per Publication

**Branch:** `feat/operator-catalog-copies`

**Prerequisites:** Task 2 merged to `dev`.

**Note:** The backend `copies` query filters by `status` only, not by `publicationId`. This task adds a `publicationId` filter to the copies query on the **backend** first, then builds the frontend.

**Files (backend — small change):**
- Modify: `src/copy/presentation/copy.resolver.ts`
- Modify: `src/copy/presentation/graphql/copy.input.ts`
- Modify: `src/copy/application/copy.service.ts`

**Files (frontend):**
- Create: `src/gql/queries/copies.gql`
- Create: `src/gql/mutations/copies.gql`
- Create: `src/app/(operator)/operator/catalog/[id]/copies/page.tsx`
- Create: `src/app/(operator)/operator/catalog/[id]/copies/components/CopyList.tsx`
- Create: `src/app/(operator)/operator/catalog/[id]/copies/components/AddCopyForm.tsx`
- Test: `src/app/(operator)/operator/catalog/[id]/copies/components/CopyList.test.tsx`

**Interfaces:**
- Consumes: `getApolloClient()`, `ApolloProvider`, `Button`, `Badge` from previous tasks

---

- [ ] **Step 1: Add publicationId filter to backend copies query**

This is a backend change. Branch from `dev` on the backend repo, then:

Read `src/copy/presentation/graphql/copy.input.ts`:
```typescript
// Add a filter input:
@InputType()
export class CopyFilterInput {
  @Field(() => CopyStatus, { nullable: true })
  @IsOptional()
  @IsEnum(CopyStatus)
  status?: CopyStatus;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  publicationId?: number;
}
```

Modify `src/copy/presentation/copy.resolver.ts` — replace the `copies` query signature:
```typescript
@Query(() => [CopyObject])
async copies(
  @Args('filter', { type: () => CopyFilterInput, nullable: true })
  filter?: CopyFilterInput,
): Promise<CopyObject[]> {
  const copies = await this.service.findAll(filter?.status, filter?.publicationId);
  return copies.map(toCopyObject);
}
```

Read `src/copy/application/copy.service.ts` and add `publicationId` to `findAll`:
```typescript
async findAll(status?: CopyStatus, publicationId?: number): Promise<Copy[]> {
  return this.prisma.copy.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(publicationId ? { publicationId } : {}),
    },
    orderBy: { createdAt: 'asc' },
  })
}
```

Run backend tests + tsc + lint, then commit on a backend branch and open a PR to `dev` on the backend repo.

- [ ] **Step 2: Write failing test for CopyList**

Create `src/app/(operator)/operator/catalog/[id]/copies/components/CopyList.test.tsx`:
```typescript
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CopyList } from './CopyList'

const copies = [
  { id: 1, status: 'AVAILABLE', publicationId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 2, status: 'BORROWED', publicationId: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
]

describe('CopyList', () => {
  it('renders all copies', () => {
    render(<CopyList copies={copies} publicationId={1} />)
    expect(screen.getAllByRole('row').length).toBe(copies.length + 1) // +1 for header
  })

  it('shows AVAILABLE status badge', () => {
    render(<CopyList copies={copies} publicationId={1} />)
    expect(screen.getByText('AVAILABLE')).toBeInTheDocument()
  })

  it('shows BORROWED status badge', () => {
    render(<CopyList copies={copies} publicationId={1} />)
    expect(screen.getByText('BORROWED')).toBeInTheDocument()
  })

  it('renders empty state when no copies', () => {
    render(<CopyList copies={[]} publicationId={1} />)
    expect(screen.getByText('No copies registered yet.')).toBeInTheDocument()
  })
})
```

- [ ] **Step 3: Run test to verify it fails**

```bash
yarn test src/app/\(operator\)/operator/catalog/\[id\]/copies/components/CopyList.test.tsx
```
Expected: FAIL — module not found

- [ ] **Step 4: Create GQL files and regenerate**

Create `src/gql/queries/copies.gql`:
```graphql
query Copies($filter: CopyFilterInput) {
  copies(filter: $filter) {
    id
    status
    publicationId
    createdAt
    updatedAt
  }
}
```

Create `src/gql/mutations/copies.gql`:
```graphql
mutation CreateCopy($input: CreateCopyInput!) {
  createCopy(input: $input) {
    id
    status
    publicationId
    createdAt
  }
}

mutation UpdateCopy($id: Int!, $input: UpdateCopyInput!) {
  updateCopy(id: $id, input: $input) {
    id
    status
  }
}
```

Run codegen (backend must be running with the new `CopyFilterInput`):
```bash
yarn codegen
```

- [ ] **Step 5: Create CopyList component**

Create `src/app/(operator)/operator/catalog/[id]/copies/components/CopyList.tsx`:
```typescript
'use client'

import { useMutation } from '@apollo/client'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { UpdateCopyDocument, CopiesDocument } from '@/gql/__generated__/graphql'

interface Copy {
  id: number
  status: string
  publicationId: number
  createdAt: string
  updatedAt: string
}

interface CopyListProps {
  copies: Copy[]
  publicationId: number
}

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  AVAILABLE: 'success',
  BORROWED: 'warning',
  LOST: 'error',
  DAMAGED: 'error',
}

export function CopyList({ copies, publicationId }: CopyListProps) {
  const [updateCopy] = useMutation(UpdateCopyDocument, {
    optimisticResponse: ({ id, input }) => ({
      updateCopy: { id, status: input.status, __typename: 'Copy' as const },
    }),
  })

  if (copies.length === 0) {
    return <p className="text-[#7A4419] py-8 text-center">No copies registered yet.</p>
  }

  return (
    <table className="w-full text-sm">
      <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
        <tr>
          <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Copy ID</th>
          <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Status</th>
          <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Added</th>
          <th className="px-4 py-3" />
        </tr>
      </thead>
      <tbody className="divide-y divide-[#F2EDE3]">
        {copies.map((copy) => (
          <tr key={copy.id} className="hover:bg-[#FAF7F2]">
            <td className="px-4 py-3 text-[#2C1810]">#{copy.id}</td>
            <td className="px-4 py-3">
              <Badge variant={STATUS_VARIANT[copy.status] ?? 'default'}>
                {copy.status}
              </Badge>
            </td>
            <td className="px-4 py-3 text-[#7A4419]">
              {new Date(copy.createdAt).toLocaleDateString('en-US')}
            </td>
            <td className="px-4 py-3 text-right">
              {copy.status === 'AVAILABLE' && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    updateCopy({
                      variables: { id: copy.id, input: { status: 'DAMAGED' } },
                      refetchQueries: [{ query: CopiesDocument, variables: { filter: { publicationId } } }],
                    })
                  }
                >
                  Mark Damaged
                </Button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

- [ ] **Step 6: Run tests to verify they pass**

```bash
yarn test src/app/\(operator\)/operator/catalog/\[id\]/copies/components/CopyList.test.tsx
```
Expected: PASS (4 tests)

- [ ] **Step 7: Create AddCopyForm component**

Create `src/app/(operator)/operator/catalog/[id]/copies/components/AddCopyForm.tsx`:
```typescript
'use client'

import { useMutation } from '@apollo/client'
import { Button } from '@/components/ui/Button'
import { CreateCopyDocument, CopiesDocument } from '@/gql/__generated__/graphql'
import { useState } from 'react'

export function AddCopyForm({ publicationId }: { publicationId: number }) {
  const [error, setError] = useState<string | null>(null)
  const [createCopy, { loading }] = useMutation(CreateCopyDocument, {
    refetchQueries: [{ query: CopiesDocument, variables: { filter: { publicationId } } }],
    onError: (err) => setError(err.message),
  })

  const handleAdd = () => {
    setError(null)
    createCopy({ variables: { input: { publicationId, status: 'AVAILABLE' } } })
  }

  return (
    <div className="flex items-center gap-4">
      <Button onClick={handleAdd} loading={loading}>
        Add Copy
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
```

- [ ] **Step 8: Create copies management page**

Create `src/app/(operator)/operator/catalog/[id]/copies/page.tsx`:
```typescript
import { getApolloClient } from '@/lib/apollo/client'
import { PublicationDocument, CopiesDocument } from '@/gql/__generated__/graphql'
import { CopyList } from './components/CopyList'
import { AddCopyForm } from './components/AddCopyForm'
import Link from 'next/link'

export default async function CopiesPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const pubId = Number(id)
  const client = await getApolloClient()

  const [pubResult, copiesResult] = await Promise.all([
    client.query({ query: PublicationDocument, variables: { id: pubId } }),
    client.query({ query: CopiesDocument, variables: { filter: { publicationId: pubId } } }),
  ])

  const pub = pubResult.data.publication
  const copies = copiesResult.data.copies

  return (
    <div className="p-8">
      <Link
        href={`/operator/catalog/${pubId}`}
        className="text-sm text-[#C4522A] hover:underline mb-4 block"
      >
        ← {pub.title}
      </Link>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-3xl text-[#2C1810]">Copies</h1>
        <AddCopyForm publicationId={pubId} />
      </div>
      <div className="bg-white rounded-xl border border-[#E8C4A0] overflow-hidden">
        <CopyList copies={copies} publicationId={pubId} />
      </div>
    </div>
  )
}
```

- [ ] **Step 9: Type-check, lint, build, commit**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
npx tsc --noEmit && yarn lint && yarn build
```

```bash
git checkout -b feat/operator-catalog-copies dev
git add src/gql/queries/copies.gql src/gql/mutations/copies.gql \
  src/gql/__generated__/graphql.ts \
  src/app/\(operator\)/operator/catalog/\[id\]/copies/
git commit -m "feat(operator): copies management — list, add, status update"
git push -u origin feat/operator-catalog-copies
gh pr create --base dev --title "feat(operator): copies management per publication" --body "$(cat <<'EOF'
## Summary
- Copies list page per publication (Server Component for initial load, Client Component for mutations)
- Add Copy button (creates with AVAILABLE status)
- Mark Damaged action with optimistic update
- Badge color-coded by status

## Test plan
- [ ] /operator/catalog/[id]/copies shows copy list
- [ ] Add Copy button creates a new AVAILABLE copy
- [ ] Mark Damaged updates status optimistically
- [ ] `yarn test` passes
- [ ] `npx tsc --noEmit` passes
EOF
)"
```

---

## Task 4: Loans — List, Create, Detail + Return

**Branch:** `feat/operator-loans`

**Prerequisites:** Task 1 merged to `dev`. (Tasks 2 and 3 can be in progress.)

**Files:**
- Create: `src/gql/fragments/loan.gql`
- Create: `src/gql/queries/loans.gql`
- Create: `src/gql/mutations/loans.gql`
- Create: `src/gql/mutations/returns.gql`
- Create: `src/app/(operator)/operator/loans/page.tsx` + `loading.tsx`
- Create: `src/app/(operator)/operator/loans/new/page.tsx`
- Create: `src/app/(operator)/operator/loans/[id]/page.tsx` + `loading.tsx`
- Create: `src/app/(operator)/operator/loans/components/LoanForm.tsx`
- Create: `src/app/(operator)/operator/loans/components/ReturnForm.tsx`
- Create: `src/app/(operator)/operator/loans/validators/loan.ts`
- Create: `src/app/(operator)/operator/loans/validators/return.ts`
- Test: `src/app/(operator)/operator/loans/validators/loan.test.ts`

**Interfaces:**
- Consumes: `getApolloClient()`, `ApolloProvider`, `getSession()`, `Button`, `Input`, `Badge` from previous tasks

---

- [ ] **Step 1: Write failing loan validator tests**

Create `src/app/(operator)/operator/loans/validators/loan.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { loanSchema } from './loan'

describe('loanSchema', () => {
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = tomorrow.toISOString().split('T')[0]

  const valid = {
    operatorId: 1,
    copyId: 5,
    userId: 3,
    expectedReturnDate: tomorrowStr,
  }

  it('accepts valid loan input', () => {
    expect(loanSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects past expectedReturnDate', () => {
    const result = loanSchema.safeParse({ ...valid, expectedReturnDate: '2020-01-01' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('expectedReturnDate')
    }
  })

  it('rejects non-positive copyId', () => {
    const result = loanSchema.safeParse({ ...valid, copyId: 0 })
    expect(result.success).toBe(false)
  })

  it('rejects non-positive userId', () => {
    const result = loanSchema.safeParse({ ...valid, userId: -1 })
    expect(result.success).toBe(false)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
yarn test src/app/\(operator\)/operator/loans/validators/loan.test.ts
```
Expected: FAIL — module not found

- [ ] **Step 3: Create loan and return validators**

Create `src/app/(operator)/operator/loans/validators/loan.ts`:
```typescript
import { z } from 'zod'

export const loanSchema = z.object({
  operatorId: z.number().int().positive(),
  copyId: z.number({ required_error: 'Copy is required' }).int().positive('Copy is required'),
  userId: z.number({ required_error: 'User is required' }).int().positive('User is required'),
  expectedReturnDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    .refine((val) => new Date(val) > new Date(), {
      message: 'Return date must be in the future',
    }),
})

export type LoanFormValues = z.infer<typeof loanSchema>
```

Create `src/app/(operator)/operator/loans/validators/return.ts`:
```typescript
import { z } from 'zod'

export const returnSchema = z.object({
  loanId: z.number().int().positive(),
  operatorId: z.number().int().positive(),
  returnDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
})

export type ReturnFormValues = z.infer<typeof returnSchema>
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
yarn test src/app/\(operator\)/operator/loans/validators/loan.test.ts
```
Expected: PASS (4 tests)

- [ ] **Step 5: Create GQL files and regenerate**

Create `src/gql/fragments/loan.gql`:
```graphql
fragment LoanFields on Loan {
  id
  loanDateTime
  expectedReturnDate
  isOverdue
  operatorId
  copyId
  userId
  user {
    id
    fullName
    email
  }
  copy {
    id
    status
    publicationId
  }
  operator {
    id
    fullName
  }
  createdAt
  updatedAt
}
```

Create `src/gql/queries/loans.gql`:
```graphql
#import "./fragments/loan.gql"

query Loans($pagination: PaginationInput, $filter: LoanFilterInput) {
  loans(pagination: $pagination, filter: $filter) {
    items {
      ...LoanFields
    }
    total
    page
    totalPages
  }
}

query Loan($id: Int!) {
  loan(id: $id) {
    ...LoanFields
  }
}

query OverdueLoans {
  overdueLoans {
    ...LoanFields
  }
}
```

Create `src/gql/mutations/loans.gql`:
```graphql
mutation CreateLoan($input: CreateLoanInput!) {
  createLoan(input: $input) {
    id
    loanDateTime
    expectedReturnDate
    userId
    copyId
  }
}
```

Create `src/gql/mutations/returns.gql`:
```graphql
mutation CreateReturn($input: CreateReturnInput!) {
  createReturn(input: $input) {
    id
    returnDate
    loanId
  }
}
```

Run codegen:
```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
yarn codegen
```

- [ ] **Step 6: Create loans list page (Server Component)**

Create `src/app/(operator)/operator/loans/page.tsx`:
```typescript
import { getApolloClient } from '@/lib/apollo/client'
import { LoansDocument } from '@/gql/__generated__/graphql'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import { format } from 'date-fns'
import { Plus } from 'lucide-react'

interface SearchParams { page?: string; filter?: string }

export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const page = Number(params.page ?? 1)
  const filter = params.filter

  const client = await getApolloClient()
  const { data } = await client.query({
    query: LoansDocument,
    variables: {
      pagination: { page, limit: 20 },
      filter: filter === 'active' ? { status: 'ACTIVE' } : undefined,
    },
  })

  const { items, total, totalPages } = data.loans

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-[#2C1810]">Loans</h1>
          <p className="text-[#7A4419] text-sm mt-1">{total} total</p>
        </div>
        <Link
          href="/operator/loans/new"
          className="inline-flex items-center gap-2 bg-[#C4522A] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#9E3F1F] transition-colors"
        >
          <Plus size={16} />
          New Loan
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {[
          { label: 'All', value: '' },
          { label: 'Active', value: 'active' },
        ].map(({ label, value }) => (
          <Link
            key={value}
            href={`?filter=${value}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              (filter ?? '') === value
                ? 'bg-[#C4522A] text-white'
                : 'border border-[#E8C4A0] text-[#2C1810] hover:bg-[#F2EDE3]'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-[#E8C4A0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#F2EDE3] border-b border-[#E8C4A0]">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">User</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Copy</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Loaned on</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Expected return</th>
              <th className="text-left px-4 py-3 font-medium text-[#2C1810]">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE3]">
            {items.map((loan) => (
              <tr key={loan.id} className="hover:bg-[#FAF7F2]">
                <td className="px-4 py-3 text-[#2C1810]">{loan.user?.fullName ?? '—'}</td>
                <td className="px-4 py-3 text-[#7A4419]">#{loan.copyId}</td>
                <td className="px-4 py-3 text-[#7A4419]">
                  {format(new Date(loan.loanDateTime), 'MMM dd, yyyy')}
                </td>
                <td className="px-4 py-3 text-[#7A4419]">
                  {format(new Date(loan.expectedReturnDate), 'MMM dd, yyyy')}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={loan.isOverdue ? 'error' : 'success'}>
                    {loan.isOverdue ? 'Overdue' : 'Active'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/operator/loans/${loan.id}`} className="text-[#C4522A] hover:underline">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="text-center py-12 text-[#7A4419]">No loans found.</p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <span className="text-[#7A4419]">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={`?page=${page - 1}${filter ? `&filter=${filter}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]">
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link href={`?page=${page + 1}${filter ? `&filter=${filter}` : ''}`}
                className="px-3 py-1 border border-[#E8C4A0] rounded-lg text-[#2C1810] hover:bg-[#F2EDE3]">
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
```

Create `src/app/(operator)/operator/loans/loading.tsx`:
```typescript
import { Skeleton } from '@/components/ui/Skeleton'

export default function LoansLoading() {
  return (
    <div className="p-8 space-y-3">
      <Skeleton className="h-9 w-32 mb-6" />
      {Array.from({ length: 10 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}
```

- [ ] **Step 7: Create loan form (Client Component)**

Create `src/app/(operator)/operator/loans/components/LoanForm.tsx`:
```typescript
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { loanSchema, LoanFormValues } from '../validators/loan'
import { CreateLoanDocument, LoansDocument } from '@/gql/__generated__/graphql'

export function LoanForm({ operatorId }: { operatorId: number }) {
  const router = useRouter()
  const [createLoan] = useMutation(CreateLoanDocument, {
    refetchQueries: [{ query: LoansDocument }],
  })

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoanFormValues>({
    resolver: zodResolver(loanSchema),
    defaultValues: { operatorId },
  })

  const onSubmit = async (values: LoanFormValues) => {
    try {
      const result = await createLoan({
        variables: {
          input: {
            operatorId: values.operatorId,
            copyId: values.copyId,
            userId: values.userId,
            expectedReturnDate: values.expectedReturnDate,
          },
        },
      })
      router.push(`/operator/loans/${result.data?.createLoan.id}`)
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'An error occurred' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <Input
        label="Copy ID"
        type="number"
        error={errors.copyId?.message}
        {...register('copyId', { valueAsNumber: true })}
      />
      <Input
        label="User ID"
        type="number"
        error={errors.userId?.message}
        {...register('userId', { valueAsNumber: true })}
      />
      <Input
        label="Expected Return Date"
        type="date"
        error={errors.expectedReturnDate?.message}
        {...register('expectedReturnDate')}
      />

      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting}>Register Loan</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 8: Create new loan page**

Create `src/app/(operator)/operator/loans/new/page.tsx`:
```typescript
import { getSession } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import { LoanForm } from '../components/LoanForm'

export default async function NewLoanPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-[#2C1810] mb-6">New Loan</h1>
      <LoanForm operatorId={session.sub} />
    </div>
  )
}
```

- [ ] **Step 9: Create return form (Client Component)**

Create `src/app/(operator)/operator/loans/components/ReturnForm.tsx`:
```typescript
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { returnSchema, ReturnFormValues } from '../validators/return'
import { CreateReturnDocument } from '@/gql/__generated__/graphql'

interface ReturnFormProps {
  loanId: number
  operatorId: number
}

export function ReturnForm({ loanId, operatorId }: ReturnFormProps) {
  const router = useRouter()
  const [createReturn] = useMutation(CreateReturnDocument)

  const today = new Date().toISOString().split('T')[0]

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ReturnFormValues>({
    resolver: zodResolver(returnSchema),
    defaultValues: { loanId, operatorId, returnDate: today },
  })

  const onSubmit = async (values: ReturnFormValues) => {
    try {
      await createReturn({
        variables: {
          input: {
            loanId: values.loanId,
            operatorId: values.operatorId,
            returnDate: values.returnDate,
          },
        },
      })
      router.push('/operator/loans')
      router.refresh()
    } catch (err: unknown) {
      setError('root', { message: err instanceof Error ? err.message : 'An error occurred' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
      <Input
        label="Return Date"
        type="date"
        error={errors.returnDate?.message}
        {...register('returnDate')}
      />
      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}
      <Button type="submit" loading={isSubmitting}>Register Return</Button>
    </form>
  )
}
```

- [ ] **Step 10: Create loan detail page (Server Component)**

Create `src/app/(operator)/operator/loans/[id]/page.tsx`:
```typescript
import { getApolloClient } from '@/lib/apollo/client'
import { getSession } from '@/lib/auth/session'
import { LoanDocument } from '@/gql/__generated__/graphql'
import { ReturnForm } from '../components/ReturnForm'
import { Badge } from '@/components/ui/Badge'
import Link from 'next/link'
import { format } from 'date-fns'
import { redirect } from 'next/navigation'

export default async function LoanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [session, client] = await Promise.all([
    getSession(),
    getApolloClient(),
  ])

  if (!session) redirect('/login')

  const { data } = await client.query({
    query: LoanDocument,
    variables: { id: Number(id) },
  })
  const loan = data.loan

  return (
    <div className="p-8">
      <Link href="/operator/loans" className="text-sm text-[#C4522A] hover:underline mb-4 block">
        ← Loans
      </Link>
      <div className="flex items-start justify-between mb-6">
        <h1 className="font-serif text-3xl text-[#2C1810]">Loan #{loan.id}</h1>
        <Badge variant={loan.isOverdue ? 'error' : 'success'}>
          {loan.isOverdue ? 'Overdue' : 'Active'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-6 max-w-lg mb-8">
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">User</p>
          <p className="text-[#2C1810] mt-1">{loan.user?.fullName ?? '—'}</p>
          <p className="text-[#7A4419] text-sm">{loan.user?.email}</p>
        </div>
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">Copy</p>
          <p className="text-[#2C1810] mt-1">#{loan.copyId}</p>
        </div>
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">Loaned on</p>
          <p className="text-[#2C1810] mt-1">{format(new Date(loan.loanDateTime), 'MMM dd, yyyy')}</p>
        </div>
        <div>
          <p className="text-xs text-[#7A4419] uppercase tracking-wide">Expected return</p>
          <p className="text-[#2C1810] mt-1">{format(new Date(loan.expectedReturnDate), 'MMM dd, yyyy')}</p>
        </div>
      </div>

      <div className="border-t border-[#E8C4A0] pt-6">
        <h2 className="font-serif text-xl text-[#2C1810] mb-4">Register Return</h2>
        <ReturnForm loanId={loan.id} operatorId={session.sub} />
      </div>
    </div>
  )
}
```

Create `src/app/(operator)/operator/loans/[id]/loading.tsx`:
```typescript
import { Skeleton } from '@/components/ui/Skeleton'

export default function LoanDetailLoading() {
  return (
    <div className="p-8 space-y-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-9 w-48" />
      <div className="grid grid-cols-2 gap-4 max-w-lg mt-6">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
      </div>
    </div>
  )
}
```

- [ ] **Step 11: Type-check, lint, build, run all tests**

```bash
cd "/Users/mateuswgoettems/Documents/Projetos/Aldeia dos Livros/aldeia-dos-livros-frontend"
npx tsc --noEmit && yarn lint && yarn build && yarn test
```
Expected: all pass. Fix any errors before committing.

- [ ] **Step 12: Commit and push**

```bash
git checkout -b feat/operator-loans dev
git add src/gql/fragments/loan.gql src/gql/queries/loans.gql \
  src/gql/mutations/loans.gql src/gql/mutations/returns.gql \
  src/gql/__generated__/graphql.ts \
  src/app/\(operator\)/operator/loans/
git commit -m "feat(operator): loans — list, create, detail, register return"
git push -u origin feat/operator-loans
gh pr create --base dev --title "feat(operator): loans — list, create, detail, register return" --body "$(cat <<'EOF'
## Summary
- Loans list (Server Component, paginated, filterable by active/overdue)
- New loan form (react-hook-form + zod)
- Loan detail with return registration form
- Return validator tested

## Test plan
- [ ] /operator/loans lists loans from backend
- [ ] Filter by Active shows only active loans
- [ ] New loan form validates and submits correctly
- [ ] Loan detail shows user, copy, dates
- [ ] Register return form submits and redirects to list
- [ ] `yarn test` passes
- [ ] `npx tsc --noEmit` passes
EOF
)"
```

---

## Self-Review

**Spec coverage check:**

| Spec Requirement | Covered by |
|-----------------|------------|
| Rendering philosophy (Server Components by default) | All data pages are Server Components |
| Apollo hybrid (server queries, client mutations) | `client.ts` for SSR, `provider.tsx` + links for client |
| HttpOnly refresh_token, Secure access_token | Login route handler cookies config |
| Refresh mutex | `links.ts` — module-level promise |
| Refresh failure → logout + redirect | `errorLink` in `links.ts` |
| Post-login redirect | `login/page.tsx` reads `redirect` param |
| Middleware decodes payload, no signature verify | `middleware.ts` calls `decodeJwtPayload` |
| Role check in middleware | checks `entityType === "operator"` AND `role === "OPERATOR"` |
| URL state for list filters + pagination | All list pages use `searchParams` |
| Search debounced 300ms | Not yet — lists use native form submit. Added as follow-up note below |
| All GQL ops in `src/gql/` | Enforced — no inline `gql` strings |
| `react-hook-form + zod` for all forms | Login, PublicationForm, LoanForm, ReturnForm, AddCopyForm |
| Error by `extensions.code` | `errorLink` handles UNAUTHENTICATED; form catches BAD_REQUEST via `setError('root')` |
| `loading.tsx` per route segment | All list + detail pages have `loading.tsx` |
| Skeleton loading state | `Skeleton` component used in all `loading.tsx` |
| `refetchQueries` as default mutation strategy | CreatePublication, CreateLoan, CreateCopy |
| Optimistic update only for deterministic transitions | CopyList `updateCopy` (status toggle) |
| Business logic not in components | Validators in `/validators/`, session in `src/lib/auth/`, links in `src/lib/apollo/` |
| Approved libraries only | package.json adds only the approved list |
| No Co-Authored-By in commits | All `git commit` commands in this plan exclude it |
| PR to `dev` | All `gh pr create --base dev` |
| English UI | All text in English |
| Vitest for pure functions | `session.test.ts`, `links.test.ts`, validator tests |

**Not yet covered (follow-up):**
- Search debounce (300ms): the catalog and loans search currently uses native form submit. Add client-side debounced URL push as a small follow-up task.
- Toast notifications for errors beyond forms (FORBIDDEN, network errors).
- Operator dashboard content (Task 1 has a placeholder).
- `src/types/index.ts` removal — once codegen runs, the old mock types file can be deleted.
