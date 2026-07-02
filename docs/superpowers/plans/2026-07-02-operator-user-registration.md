# Operator User Registration + Forced Password Change — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Operators register library users from a new "Users" menu entry; auto-generated provisional passwords force the user to set their own password on first login.

**Architecture:** Three sequential parts, one branch/PR each. Part A (backend repo): persist and propagate a `mustChangePassword` flag through Prisma, the JWT and `changePassword`. Part B (frontend repo): operator Users section (list + create form with password generator). Part C (frontend repo): `/alterar-senha` page, cookie-rewriting route handler and proxy enforcement.

**Tech Stack:** NestJS + Prisma + GraphQL code-first (backend); Next.js 16 App Router, Apollo Client 3, react-hook-form + zod v4, vitest + testing-library (frontend).

**Spec:** `docs/superpowers/specs/2026-07-02-operator-user-registration-design.md`

## Global Constraints

- Repos: backend `…/aldeia-dos-livros-backend`, frontend `…/aldeia-dos-livros-frontend`. Both branch off `dev`, PR back to `dev` (`gh pr create --base dev`), PR text in English, no `Co-Authored-By`.
- TDD: write the failing test, watch it fail, implement, watch it pass.
- Before every push (backend): `npx tsc --noEmit -p tsconfig.build.json` && `yarn lint:check` && `yarn build` && `yarn test`.
- Before every push (frontend): `npx tsc --noEmit` && `yarn lint` (0 errors) && `yarn build` && `yarn test`.
- Password criteria everywhere: 6–32 chars, regex `/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/`.
- Frontend generated types live in `src/gql/__generated__/graphql.ts` (hand-maintained; AST via `graphql.parse` — see Task B3 helper script).
- `.gql` documents under `src/gql/` are kept in sync as source of truth for future codegen.

---

# Part A — Backend (`feat/user-must-change-password`)

Branch: `git checkout dev && git pull && git checkout -b feat/user-must-change-password`

### Task A1: Prisma flag + CreateUserInput + UserService.create

**Files:**
- Modify: `prisma/schema.prisma` (User model)
- Modify: `src/user/presentation/graphql/user.input.ts`
- Modify: `src/user/application/user.service.ts` (create)
- Test: `src/user/application/user.service.spec.ts`

**Interfaces:**
- Produces: `User.mustChangePassword: boolean` column (default false); `CreateUserInput.mustChangePassword?: boolean`.

- [ ] **A1.1 Failing test** — in `user.service.spec.ts`, inside `describe('create')` (create one if missing, following the existing mock style of `loan.service.spec.ts`):

```ts
it('persists mustChangePassword when the password is provisional', async () => {
  mockPrisma.user.findFirst.mockResolvedValue(null);
  mockPrisma.user.create.mockResolvedValue({ id: 1 });

  await service.create({ ...baseInput, mustChangePassword: true });

  expect(mockPrisma.user.create).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({ mustChangePassword: true }),
    }),
  );
});

it('defaults mustChangePassword to false', async () => {
  mockPrisma.user.findFirst.mockResolvedValue(null);
  mockPrisma.user.create.mockResolvedValue({ id: 1 });

  await service.create(baseInput);

  expect(mockPrisma.user.create).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({ mustChangePassword: false }),
    }),
  );
});
```

(`baseInput`: cpf/matricula/fullName/username/email/password literal object.)

- [ ] **A1.2 Run** `yarn test user.service` → both FAIL (create called without the key / TS error on input field).
- [ ] **A1.3 Implement:**
  - `schema.prisma` User model, after `active`: `mustChangePassword Boolean @default(false)`.
  - Migration: `docker-compose up -d` (postgres) then `npx prisma migrate dev --name add-user-must-change-password`.
  - `user.input.ts` CreateUserInput (before the optional block):

```ts
@Field({ nullable: true })
@IsOptional()
@IsBoolean()
mustChangePassword?: boolean;
```

  - `user.service.ts` create — destructure and persist:

```ts
const { password, mustChangePassword, ...data } = input;
// … existing conflict check + hash …
return this.prisma.user.create({
  data: {
    ...data,
    role: data.role ?? UserRole.STUDENT,
    mustChangePassword: mustChangePassword ?? false,
    passwordHash,
    salt,
  },
});
```

- [ ] **A1.4 Run** `yarn test user.service` → PASS.
- [ ] **A1.5 Commit** `feat: persist mustChangePassword on user creation` (include `prisma/migrations/*`).

### Task A2: JWT claim + AuthToken field

**Files:**
- Modify: `src/auth/domain/auth-payload.interface.ts`
- Modify: `src/auth/presentation/graphql/auth-token.type.ts`
- Modify: `src/auth/application/auth.service.ts` (`resolveCredentials`, `generateTokens`, `refreshToken`)
- Test: `src/auth/application/auth.service.spec.ts`

**Interfaces:**
- Consumes: `User.mustChangePassword` from A1.
- Produces: `JwtPayload.mustChangePassword?: boolean`; `AuthToken.mustChangePassword: boolean` (GraphQL non-null, default false).

- [ ] **A2.1 Failing test** — in `auth.service.spec.ts`, follow the existing login test setup (mock prisma user lookup):

```ts
it('login returns mustChangePassword=true and signs it into the JWT for a provisional user', async () => {
  mockPrisma.user.findUnique.mockResolvedValue({
    ...fakeUser,
    mustChangePassword: true,
  });

  const result = await service.login(fakeUser.email, 'Test@123');

  expect(result.mustChangePassword).toBe(true);
  expect(mockJwt.sign).toHaveBeenCalledWith(
    expect.objectContaining({ mustChangePassword: true }),
    expect.anything(),
  );
});

it('login returns mustChangePassword=false for operators', async () => {
  mockPrisma.user.findUnique.mockResolvedValue(null);
  mockPrisma.operator.findUnique.mockResolvedValue(fakeOperator);

  const result = await service.login(fakeOperator.email, 'Test@123');

  expect(result.mustChangePassword).toBe(false);
});
```

- [ ] **A2.2 Run** `yarn test auth.service` → FAIL.
- [ ] **A2.3 Implement:**
  - `auth-payload.interface.ts`: add `mustChangePassword?: boolean;` to `JwtPayload`.
  - `auth-token.type.ts`: add

```ts
@Field()
mustChangePassword: boolean;
```

  - `auth.service.ts` `resolveCredentials` user branch payload: add `mustChangePassword: user.mustChangePassword,`.
  - `generateTokens` return: add `mustChangePassword: payload.mustChangePassword ?? false,`.
  - `refreshToken`: destructure `mustChangePassword` and pass it through to `generateTokens`.
- [ ] **A2.4 Run** `yarn test auth.service` → PASS (fix any other specs asserting the old AuthToken shape).
- [ ] **A2.5 Commit** `feat: expose mustChangePassword in JWT and login payload`.

### Task A3: changePassword returns fresh tokens and clears the flag

**Files:**
- Modify: `src/auth/application/auth.service.ts` (changePassword)
- Modify: `src/auth/presentation/auth.resolver.ts` (return type)
- Test: `src/auth/application/auth.service.spec.ts`

**Interfaces:**
- Produces: `changePassword(...): Promise<AuthToken>` (GraphQL mutation now returns `AuthToken!`). Clears `mustChangePassword` for users.

- [ ] **A3.1 Failing tests:**

```ts
it('changePassword clears mustChangePassword and returns fresh tokens', async () => {
  mockPrisma.user.findUnique.mockResolvedValue({
    ...fakeUser,
    mustChangePassword: true,
  });

  const result = await service.changePassword(1, 'user', {
    currentPassword: 'Test@123',
    newPassword: 'Newpass@1',
  });

  expect(mockPrisma.user.update).toHaveBeenCalledWith(
    expect.objectContaining({
      data: expect.objectContaining({ mustChangePassword: false }),
    }),
  );
  expect(result.accessToken).toBeDefined();
  expect(result.mustChangePassword).toBe(false);
});
```

- [ ] **A3.2 Run** → FAIL (returns boolean).
- [ ] **A3.3 Implement** — `changePassword` user branch update data becomes `{ passwordHash, salt, mustChangePassword: false }`; keep the entity loaded (it already is) and finish with:

```ts
return this.generateTokens({
  sub: userId,
  email: entity.email,
  role: entityType === 'user' ? entity.role : 'OPERATOR',
  entityType: entityType as EntityType,
  mustChangePassword: false,
});
```

  (Restructure the user/operator branches so `entity` is in scope; resolver: `@Mutation(() => AuthToken)` and `Promise<AuthToken>`.)
- [ ] **A3.4 Run** full `yarn test` → PASS (update `auth.resolver.spec.ts` mocks if they assert boolean).
- [ ] **A3.5 Verification battery + push + PR** titled `feat: mustChangePassword flow for provisional user passwords`.

---

# Part B — Frontend: operator Users section (`feat/operator-user-registration`)

Branch off updated `dev`. Commit the spec + this plan on this branch too.

### Task B1: zod validator

**Files:**
- Create: `src/app/(operator)/operator/users/validators/user.ts`
- Test: `src/app/(operator)/operator/users/validators/user.test.ts`

**Interfaces:**
- Produces: `createUserSchema`, `CreateUserFormData` (fields: cpf, matricula, fullName, username, email, password, role: 'STUDENT'|'PROFESSOR'|'STAFF', phone?: string).

- [ ] **B1.1 Failing tests** (mirror `operators/validators` style; use `safeParse`): valid input passes; weak password (`abc123`) fails; missing cpf fails; phone optional/empty-string OK; maxLengths (cpf 14, matricula 10, fullName 60, username 20, email 80, phone 13) enforced.
- [ ] **B1.2 Run** `yarn test users/validators` → FAIL (module missing).
- [ ] **B1.3 Implement:**

```ts
import { z } from 'zod'

const PASSWORD_REGEX = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/

export const createUserSchema = z.object({
  cpf: z.string().min(1, 'CPF is required').max(14),
  matricula: z.string().min(1, 'Matrícula is required').max(10),
  fullName: z.string().min(1, 'Full name is required').max(60),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20),
  email: z.string().email('Invalid email address').max(80),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(32)
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase and a number or special character'),
  role: z.enum(['STUDENT', 'PROFESSOR', 'STAFF']),
  phone: z.string().max(13).optional().or(z.literal('')),
})

export type CreateUserFormData = z.infer<typeof createUserSchema>
```

- [ ] **B1.4 Run** → PASS. **B1.5 Commit** `feat: add user registration validator`.

### Task B2: password generator

**Files:**
- Create: `src/lib/auth/generate-password.ts`
- Test: `src/lib/auth/generate-password.test.ts`

**Interfaces:**
- Produces: `generatePassword(length = 12): string` — always satisfies the password criteria.

- [ ] **B2.1 Failing tests:** length 12 by default; contains uppercase, lowercase, digit and special; matches `PASSWORD_REGEX`; 100 runs all pass the schema from B1; two calls differ.
- [ ] **B2.2 Run** → FAIL. **B2.3 Implement** (crypto-based, ambiguous chars excluded):

```ts
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const LOWER = 'abcdefghijkmnpqrstuvwxyz'
const DIGITS = '23456789'
const SPECIAL = '!@#$%&*'
const ALL = UPPER + LOWER + DIGITS + SPECIAL

function pick(set: string): string {
  const buf = new Uint32Array(1)
  crypto.getRandomValues(buf)
  return set[buf[0] % set.length]
}

export function generatePassword(length = 12): string {
  const chars = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SPECIAL)]
  while (chars.length < length) chars.push(pick(ALL))
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1)
    crypto.getRandomValues(buf)
    const j = buf[0] % (i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}
```

- [ ] **B2.4 Run** → PASS. **B2.5 Commit** `feat: add password generator`.

### Task B3: GQL documents + generated types

**Files:**
- Create: `src/gql/mutations/users.gql` (CreateUser)
- Modify: `src/gql/queries/users.gql` (add UsersPage)
- Modify: `src/gql/__generated__/graphql.ts`

**Interfaces:**
- Produces: `UserRole` union type; `CreateUserInput` type (cpf, matricula, fullName, username, email, password, role?, phone?, mustChangePassword?); `UsersPageQuery`/`UsersPageDocument`; `CreateUserMutation`/`CreateUserDocument`.

- [ ] **B3.1 Documents:**

```graphql
query UsersPage($pagination: PaginationInput) {
  users(pagination: $pagination) {
    items { id cpf matricula fullName username email role active createdAt }
    total
    page
    totalPages
  }
}

mutation CreateUser($input: CreateUserInput!) {
  createUser(input: $input) { id fullName email }
}
```

- [ ] **B3.2 Types in `__generated__/graphql.ts`** (next to the other manual blocks):

```ts
export type UserRole = 'STUDENT' | 'PROFESSOR' | 'STAFF';

export type CreateUserInput = {
  cpf: string; matricula: string; fullName: string; username: string;
  email: string; password: string;
  role?: UserRole | null | undefined;
  phone?: string | null | undefined;
  mustChangePassword?: boolean | null | undefined;
};

export type UsersPageQueryVariables = Exact<{ pagination?: PaginationInput | null | undefined }>;
export type UsersPageQuery = { users: { total: number, page: number, totalPages: number, items: Array<{ id: number, cpf: string, matricula: string, fullName: string, username: string, email: string, role: UserRole, active: boolean, createdAt: unknown }> } };

export type CreateUserMutationVariables = Exact<{ input: CreateUserInput }>;
export type CreateUserMutation = { createUser: { id: number, fullName: string, email: string } };
```

- [ ] **B3.3 DocumentNodes** — generate AST with the scratch script pattern (parse the two operations with `graphql.parse` + strip `loc`, e.g. `node scripts/…` as done for MyLoans) and add `UsersPageDocument` / `CreateUserDocument` constants typed `DocumentNode<UsersPageQuery, UsersPageQueryVariables>` etc.
- [ ] **B3.4 Run** `npx tsc --noEmit` → PASS. **B3.5 Commit** `feat: add UsersPage and CreateUser GraphQL documents`.

### Task B4: UserForm component

**Files:**
- Create: `src/app/(operator)/operator/users/components/UserForm.tsx`
- Test: `src/app/(operator)/operator/users/components/UserForm.test.tsx`

**Interfaces:**
- Consumes: B1 schema, B2 generator, B3 `CreateUserDocument`/`UsersPageDocument`.
- Produces: `<UserForm />` (create-only, no props).

- [ ] **B4.1 Failing tests** (mock `@apollo/client` `useMutation` and `next/navigation` like `CopyList.test.tsx`): renders all 8 fields; submitting empty shows required errors; clicking **Generate** fills the password input with a 12-char value and shows it as text; after generating, submit calls the mutation with `mustChangePassword: true`; typing in the password field after generating reverts to `mustChangePassword: false`.
- [ ] **B4.2 Run** → FAIL. **B4.3 Implement** — pattern of `OperatorForm` (create branch only) plus:

```tsx
const [autoGenerated, setAutoGenerated] = useState(false)
const [showPassword, setShowPassword] = useState(false)

const handleGenerate = () => {
  const pwd = generatePassword()
  setValue('password', pwd, { shouldValidate: true })
  setAutoGenerated(true)
  setShowPassword(true)
}
// register('password') with onChange: () => setAutoGenerated(false)
// copy button: navigator.clipboard.writeText(getValues('password'))
// onSubmit input: { ...values, phone: values.phone || undefined, mustChangePassword: autoGenerated }
// role: <select {...register('role')} defaultValue="STUDENT"> options STUDENT/PROFESSOR/STAFF
// success: router.push('/operator/users'); router.refresh()
```

  Password input: `type={showPassword ? 'text' : 'password'}`, with "Generate" and "Copy" (visible only when a value exists) buttons beside it, labels in English like the rest of the operator panel.
- [ ] **B4.4 Run** → PASS. **B4.5 Commit** `feat: add operator user registration form`.

### Task B5: pages + menu

**Files:**
- Create: `src/app/(operator)/operator/users/page.tsx` (list)
- Create: `src/app/(operator)/operator/users/new/page.tsx`
- Modify: `src/components/layout/OperatorShell.tsx` (menu item)

**Interfaces:**
- Consumes: B3 `UsersPageDocument`, B4 `UserForm`.

- [ ] **B5.1 List page** — mirror `operators/page.tsx`: server component, `client.query({ query: UsersPageDocument, variables: { pagination: { page, limit: 20 } } })` with `page` from `searchParams` (Promise in Next 16); table columns Full Name, Matrícula, Email, Role (badge), Status (Active/Inactive badge), Created; header button "New User" → `/operator/users/new`; footer Prev/Next links (`?page=N`) when `totalPages > 1`.
- [ ] **B5.2 New page** — mirror `operators/new/page.tsx`: heading "New User" + `<UserForm />`.
- [ ] **B5.3 Menu** — in `OperatorShell.tsx` NAV_ITEMS insert between Loans and Operators: `{ href: '/operator/users', label: 'Users', icon: Contact }` (import `Contact` from lucide-react).
- [ ] **B5.4 Full battery** (`tsc`, `yarn lint`, `yarn build`, `yarn test`) → all PASS. **B5.5 Commit + push + PR** `feat: operator user registration (list + form)`.

---

# Part C — Frontend: forced first-login change (`feat/first-login-password-change`)

Branch off updated `dev`. Requires Part A merged and deployed to the dev backend.

### Task C1: change-password validator

**Files:**
- Create: `src/app/alterar-senha/validators/change-password.ts`
- Test: `src/app/alterar-senha/validators/change-password.test.ts`

**Interfaces:**
- Produces: `changePasswordSchema` — `{ currentPassword: string (min 1), newPassword: password criteria, confirmPassword }` with `.refine` newPassword === confirmPassword (message on confirmPassword).

- [ ] **C1.1 Failing tests:** valid passes; weak newPassword fails; mismatched confirmation fails with message on `confirmPassword`; empty currentPassword fails.
- [ ] **C1.2 → C1.4** RED → implement → GREEN. **C1.5 Commit.**

### Task C2: /api/auth/change-password route handler

**Files:**
- Create: `src/app/api/auth/change-password/route.ts`
- Test: `src/app/api/auth/change-password/route.test.ts`

**Interfaces:**
- Consumes: `access_token` cookie (bearer), backend mutation `changePassword(input) { accessToken refreshToken entityType role mustChangePassword }`.
- Produces: `POST` accepting `{ currentPassword, newPassword }`, rewriting both auth cookies from the fresh tokens, returning `{ ok: true }`; 401 passthrough on GraphQL error.

- [ ] **C2.1 Failing tests** (pattern of `login/route.test.ts`): success rewrites `access_token` (path `/`, maxAge 15m) and `refresh_token` (HttpOnly, path `/api/auth/refresh`) with the new values; GraphQL `UNAUTHENTICATED` → 401; missing cookie → 401 without calling fetch.
- [ ] **C2.2 → C2.4** RED → implement (mirror `login/route.ts`, raw mutation string, `Authorization: Bearer <token>` header) → GREEN. **C2.5 Commit.**

### Task C3: /alterar-senha page

**Files:**
- Create: `src/app/alterar-senha/page.tsx` (+ client form component `components/ChangePasswordForm.tsx`)
- Test: `src/app/alterar-senha/components/ChangePasswordForm.test.tsx`

**Interfaces:**
- Consumes: C1 schema, C2 endpoint.
- Produces: page with pt-BR copy ("Defina sua nova senha"), fields Senha atual / Nova senha / Confirmar nova senha; on success `window.location.assign('/minha-area')`.

- [ ] **C3.1 Failing tests:** renders 3 fields; shows zod errors; successful submit POSTs to `/api/auth/change-password` (mock `global.fetch`) and shows no error.
- [ ] **C3.2 → C3.4** RED → implement (login page pattern: rhf + zodResolver + serverError state) → GREEN. **C3.5 Commit.**

### Task C4: proxy + login integration

**Files:**
- Modify: `src/lib/auth/jwt.ts` (`SessionPayload.mustChangePassword?: boolean`; `resolveLoginRedirect` accepts `mustChangePassword` and short-circuits to `/alterar-senha`)
- Modify: `src/proxy.ts` (redirect rule)
- Modify: `src/app/api/auth/login/route.ts` (+ mutation selection + response field) and `src/app/login/page.tsx` (pass flag)
- Tests: `src/lib/auth/jwt.test.ts`, `src/proxy.test.ts`, `src/app/api/auth/login/route.test.ts`

**Interfaces:**
- Produces: `resolveLoginRedirect(entityType, redirect, mustChangePassword?)` → `/alterar-senha` when flag true; proxy: user with `mustChangePassword: true` claim hitting `/minha-area` or `/catalogo` → redirect `/alterar-senha`.

- [ ] **C4.1 Failing tests:** resolver returns `/alterar-senha` for user+flag regardless of redirect param; proxy redirects flagged user from `/minha-area` and `/catalogo` to `/alterar-senha` but lets them through after flag cleared (token without claim); login route body includes `mustChangePassword`.
- [ ] **C4.2 → C4.4** RED → implement → GREEN (login page: `resolveLoginRedirect(data.entityType, redirect, data.mustChangePassword)`).
- [ ] **C4.5 Full battery + push + PR** `feat: forced password change on first login`.

---

## Self-review notes

- Spec coverage: A1↔spec A.1, A2↔A.2, A3↔A.3, B1–B5↔spec B.1–B.5, C1–C4↔spec C.1–C.3. Out-of-scope items untouched.
- `/alterar-senha` itself must NOT be blocked by the proxy rule (it is not under `/minha-area`/`/catalogo`; no matcher entry needed — it only needs the access_token cookie for the API call).
- Type consistency: `mustChangePassword` is optional in JWT/`SessionPayload`, non-null (default false) in `AuthToken` and the login route response.
