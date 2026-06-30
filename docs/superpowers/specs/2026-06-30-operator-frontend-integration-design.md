# Operator Frontend Integration — Design Spec

**Date:** 2026-06-30
**Scope:** First delivery — operator persona only (login, catalog management, loans)
**Out of scope:** User persona, S3/MinIO cover upload, schema sync pipeline, i18n, observability

---

## 1. Context

The backend is a NestJS GraphQL API (Apollo Server 4, code-first) deployed on Kubernetes. The frontend is Next.js 16 with TypeScript and Tailwind CSS. This spec covers the integration between the two for the operator persona.

The backend exposes two personas via JWT:
- **operator** — library staff, full write access
- **user** — reader, read-only access to their own data

This delivery covers the operator only. The user persona integration follows in a subsequent spec.

---

## 2. Rendering Philosophy

Use Server Components whenever possible. A component becomes a Client Component only when it requires:

- Local form state
- Browser APIs
- Drag and drop
- Optimistic updates
- Real-time subscriptions

Otherwise, all data fetching stays on the server.

**Server Components own the data. Client Components receive serializable props.**

This rule prevents the codebase from accumulating unnecessary `"use client"` directives as the project grows. When in doubt, start server-side and move to client only when there is a concrete reason.

---

## 3. Architecture

```
Browser
  │
  ├── Server Components (Next.js)
  │     └── Apollo Client (server-side) ──→ Backend GraphQL
  │           └── reads access_token from HttpOnly cookie
  │
  ├── Client Components
  │     └── ApolloProvider ──→ Backend GraphQL
  │           └── authLink injects Bearer token on every request
  │           └── errorLink intercepts UNAUTHENTICATED → refresh mutex → retry
  │
  └── /api/auth (Route Handlers)
        ├── POST /api/auth/login    → calls login mutation, sets HttpOnly cookies
        ├── POST /api/auth/refresh  → calls refreshToken mutation, renews cookies
        └── POST /api/auth/logout   → clears cookies
```

Server Actions are not used for GraphQL mutations. All backend communication happens through Apollo Client or dedicated Route Handlers.

---

## 4. Authentication

### Cookies

| Cookie | Value | Max-Age | Path | Flags |
|--------|-------|---------|------|-------|
| `access_token` | JWT (15min) | 15min | `/` | HttpOnly, Secure, SameSite=Strict |
| `refresh_token` | JWT (7d) | 7d | `/api/auth/refresh` | HttpOnly, Secure, SameSite=Strict |

The `refresh_token` Path restriction ensures the browser never sends it to the GraphQL endpoint — only to the refresh route handler.

### Route protection — middleware.ts

The middleware Base64URL-decodes the JWT payload without verifying its signature. Its purpose is only to determine whether navigation should proceed. Authorization is enforced by the backend on every GraphQL request.

On every request to `/operator/*`, the middleware checks:

1. `access_token` cookie is present
2. The decoded payload has `entityType === "operator"` and `role === "OPERATOR"`

A valid user JWT does not grant access to operator routes. On failure, redirect to `/login?redirect=<original-path>`.

### Refresh mutex

Multiple simultaneous 401 responses must not trigger multiple refresh calls:

```
10 concurrent requests all receive 401
  │
  ├── first request: refresh not running → starts refresh, stores promise
  │
  └── remaining 9: refresh already running → wait on same promise
        │
        └── all retry with the new access_token after refresh resolves
```

Implemented in `src/lib/apollo/links.ts` using a module-level promise variable that is set on refresh start and cleared on completion.

### Refresh failure

If the refresh call fails (expired refresh token, network error):

```
refresh failure
  │
  ├── clear both cookies (POST /api/auth/logout)
  ├── redirect to /login?redirect=<current-path>
  └── show toast: "Session expired. Please log in again."
```

### Post-login redirect

On successful login, read the `redirect` query param and navigate there. If absent, default to `/operator`.

```
/operator/catalog?search=harry
  ↓ token expired
/login?redirect=%2Foperator%2Fcatalog%3Fsearch%3Dharry
  ↓ login success
/operator/catalog?search=harry
```

---

## 5. Routes

| Path | Description | Render |
|------|-------------|--------|
| `/login` | Operator login | Client |
| `/operator` | Dashboard | Server |
| `/operator/catalog` | Publications list (search + filter + pagination) | Server |
| `/operator/catalog/new` | Create publication form | Client |
| `/operator/catalog/[id]` | Publication detail + copies list | Server |
| `/operator/catalog/[id]/edit` | Edit publication form | Client |
| `/operator/catalog/[id]/copies` | Manage copies (add, change status) | Client |
| `/operator/loans` | Loans list (filters: active, overdue + pagination) | Server |
| `/operator/loans/new` | Register loan form | Client |
| `/operator/loans/[id]` | Loan detail + register return | Client |

All UI text is in English. i18n support (`next-intl`) is planned for a future delivery — no hardcoded Portuguese strings in new code.

---

## 6. Data Layer

### Apollo Client setup

```
src/lib/apollo/
  client.ts       → server-side Apollo Client (new instance per request, reads cookie)
  provider.tsx    → ApolloProvider for client components
  links.ts        → authLink + errorLink with refresh mutex
```

### Apollo philosophy

Correctness is preferred over minimizing network requests. When in doubt, prefer refetching over manual cache manipulation.

### Apollo cache policies

```typescript
new InMemoryCache({
  typePolicies: {
    Publication: { keyFields: ['id'] },
    Loan: { keyFields: ['id'] },
    Copy: { keyFields: ['id'] },
    User: { keyFields: ['id'] },
    Operator: { keyFields: ['id'] },
  },
})
```

**Fetch policy defaults:**
- Server Components (SSR): `network-only` — always fresh, no stale cache served to HTML
- Client Components: `cache-first` for reads, mutations use `cache-and-network`

### Mutation cache update strategy

After a mutation, use `refetchQueries` as the default (simple and correct). Use `cache.modify` only when the list is paginated and a full refetch would lose the user's scroll position.

Optimistic updates are limited to deterministic state transitions (e.g., copy status toggle). Create, delete, and complex update operations always wait for the server response.

### Auth route handlers

```
src/app/api/auth/
  login/route.ts    → POST: calls login mutation, sets cookies
  refresh/route.ts  → POST: calls refreshToken mutation, renews access_token
  logout/route.ts   → POST: clears both cookies
```

### Session (server-side only)

```
src/lib/auth/session.ts
  getSession() → { id, email, role, entityType } | null
```

Decodes the `access_token` cookie payload without signature verification. Called directly in Server Components. Client Components receive session data as props — no React context for session.

The frontend does not verify JWT signatures. Authentication is ultimately enforced by the backend GraphQL API.

### GraphQL operations

All GraphQL operations must live under `src/gql`. Components must import generated `TypedDocumentNode` operations. Ad-hoc GraphQL strings outside this directory are not allowed.

```
src/gql/
  __generated__/
    graphql.ts
  fragments/
    publication.gql
    loan.gql
  mutations/
    auth.gql          → login, refreshToken, changePassword
    catalog.gql       → createPublication, updatePublication, removePublication
    loans.gql         → createLoan, removeLoan
  queries/
    catalog.gql       → publications, publication
    loans.gql         → loans, overdueLoans, loan
```

### Type generation

For this delivery, `@graphql-codegen/cli` runs against the local backend with `GRAPHQL_INTROSPECTION=true`:

```bash
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:3000/graphql
yarn codegen
```

Generated output lives in `src/gql/__generated__/graphql.ts` and replaces `src/types/index.ts`.

**Important:** The backend's `src/schema.gql` is currently gitignored. A follow-up pipeline will commit the SDL on schema changes and open a PR to this repo automatically. Until then, codegen requires the backend running locally with introspection enabled.

---

## 7. Business Logic

Business logic must not live inside React components. React components orchestrate rendering and user interaction only. Shared business rules belong in reusable modules under `src/lib`.

---

## 8. Forms

All forms use:

```
react-hook-form + zod + @hookform/resolvers
```

Zod schemas mirror backend validation rules. On submission:
1. Zod validates client-side first (instant feedback)
2. If mutation returns a `BAD_REQUEST` error, map `extensions.originalError.message` to the relevant field

---

## 9. Error Handling

GraphQL errors are classified by `extensions.code`:

| Code | Handling |
|------|----------|
| `UNAUTHENTICATED` | Trigger refresh flow (see Section 4) |
| `FORBIDDEN` | Toast: "You don't have permission to do this" |
| `BAD_REQUEST` | Map to form field error if inside a form; toast otherwise |
| `INTERNAL_SERVER_ERROR` | Error boundary catches, shows generic error page |
| Network error | Toast: "Connection error. Please try again." |

Client Components use an `ErrorBoundary` wrapper at the route segment level. Server Components propagate errors to the nearest `error.tsx`.

---

## 10. Loading States

**Server Components:** `loading.tsx` per route segment — Next.js renders it automatically with Suspense.

**Client Components:**
- Data fetching: `Skeleton` components matching the layout of the content
- Mutations: button `disabled` + spinner while pending
- Page transitions: no global spinner — rely on per-segment `loading.tsx`

No global loading indicator. Loading state is always local to the component that owns the operation.

---

## 11. Pagination, Search, and URL State

All list state lives in the URL — never in React state.

```
/operator/catalog?page=2&search=harry+potter&status=available
/operator/loans?page=1&filter=overdue
```

**Pagination:** offset-based, matching the backend `PaginationInput`. Page size defaults to 20.

**Search:** debounced at 300ms on input change. The debounced value is pushed to the URL via `router.replace` (no history entry per keystroke).

**Filters:** controlled via URL search params. Filter changes reset page to 1.

This approach means filtered/paginated views are shareable, bookmarkable, and survive a page refresh.

---

## 12. Components

### Structure

```
src/components/
  ui/                   → primitives: Button, Input, Badge, Table, Modal, Skeleton, Toast
  layout/
    OperatorShell.tsx   → sidebar + header for all /operator/* pages
  catalog/              → PublicationCard, CopyStatusBadge, CopyList, etc.
  loans/                → LoanRow, LoanStatusBadge, ReturnForm, etc.
```

### Feature folder structure

```
src/app/operator/catalog/
  components/     → catalog-specific components
  hooks/          → usePublicationSearch, useCopyStatus, etc.
  validators/     → zod schemas for publication forms
```

### Design System

Primitives follow the existing visual system established in the home page:

| Token | Value |
|-------|-------|
| Primary bg | `#2C1810` |
| Accent | `#C4522A` |
| Surface | `#F2EDE3` |
| Border | `#E8C4A0` |
| Text primary | `#2C1810` |
| Text muted | `#7A4419` |
| Font serif | for headings |
| Font sans | for body |
| Icons | Lucide + Heroicons (already installed) |
| Dark mode | not in scope for this delivery |

No external component library is added.

### Approved libraries

```
@apollo/client
@graphql-codegen/cli
react-hook-form
zod
@hookform/resolvers
tailwindcss
clsx
tailwind-merge
date-fns
```

New runtime dependencies should be introduced only when there is a clear architectural benefit.

---

## 13. Accessibility

- All interactive elements must be keyboard-navigable
- Modals trap focus and close on Escape
- Form inputs have associated `<label>` elements
- Buttons with icon-only content have `aria-label`
- Color is never the only indicator of status (always paired with text or icon)
- Focus is restored to the trigger element when a modal closes

---

## 14. Environment Variables

| Variable | Used by | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_GRAPHQL_URL` | Apollo Client (client-side), codegen | Public GraphQL endpoint |
| `GRAPHQL_INTERNAL_URL` | Apollo Client (server-side) | Internal endpoint (avoids public network hop in SSR) |
| `NODE_ENV` | Cookie Secure flag | `production` enables Secure cookies |

---

## 15. Security

- Cookies are `HttpOnly`, `Secure` (production), `SameSite=Strict`
- `SameSite=Strict` provides CSRF protection for cookie-based auth — no additional CSRF token needed for same-origin requests
- The frontend never holds or verifies JWT secrets — that responsibility belongs entirely to the backend
- Content Security Policy: to be defined before production deploy (tracked as follow-up)

---

## 16. Testing Strategy

- **Unit:** Vitest for pure functions (validators, auth helpers, link logic)
- **Component:** React Testing Library for UI components
- **E2E:** Playwright for critical flows (login, create publication, register loan, register return)

Tests are written alongside implementation. E2E tests run against a local backend with seeded data.

---

## 17. Observability

Frontend observability is out of scope for this delivery. Operational monitoring and distributed tracing are handled by the backend services. Browser console logging may be used during development only.

---

## 18. Future BFF

The current `/api/auth` route handlers are already a partial BFF pattern. The architecture deliberately keeps backend calls server-side, making it straightforward to evolve toward a full BFF where all GraphQL calls go through Next.js route handlers rather than directly from the browser. No refactoring is required to make this transition — it is an additive change.

---

## 19. Decisions Log

| Decision | Rationale |
|----------|-----------|
| Apollo Client hybrid (server queries + client mutations) | SSR data loading without depending on experimental RSC Apollo APIs |
| HttpOnly cookies, SameSite=Strict | Tokens never exposed to JS; CSRF protection without extra token |
| `refresh_token` Path restricted to `/api/auth/refresh` | Browser never sends refresh token to GraphQL endpoint |
| Refresh mutex | Prevents N concurrent 401s from triggering N refresh calls |
| Middleware decodes payload only, no signature verification | JWT secret stays exclusively in the backend |
| Middleware checks role, not just presence | A user JWT must not grant access to operator routes |
| URL state for all list filters and pagination | Shareable, bookmarkable, survives refresh |
| `refetchQueries` as default mutation strategy | Simple and correct; `cache.modify` only when refetch loses scroll position |
| Optimistic updates only for deterministic transitions | Avoids complex rollback logic for ambiguous operations |
| `react-hook-form + zod` | Client validation mirrors backend rules; integrates with Apollo error mapping |
| No global state library | Apollo covers server state; session is server-side only |
| No external component library | Existing design system is sufficient |
| No Server Actions for mutations | All backend communication through Apollo Client or Route Handlers |
| English UI, i18n later | `next-intl` planned as follow-up; no hardcoded Portuguese strings in new code |
| Codegen from introspection now, SDL file later | Unblocks integration immediately; SDL pipeline is next priority |

---

## 20. Follow-up Tasks (out of scope, high priority)

1. **Schema sync pipeline** — backend CI commits `src/schema.gql` on schema changes and opens a PR to this repo. Unblocks codegen without introspection.
2. **Content Security Policy** — define and enforce before production deploy.
3. **User persona integration** — catalog browsing, loan history, profile.
4. **S3/MinIO cover upload** — `generateCoverUploadUrl` mutation + presigned PUT flow.
5. **i18n** — `next-intl` with PT-BR as default and EN as secondary.
