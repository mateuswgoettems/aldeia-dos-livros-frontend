# Self-Signup + Operator User Management — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Public account self-signup; operators can revoke (block borrowing) and delete users, with both rules enforced by the backend.

**Architecture:** Three sequential parts, one branch/PR each. Part 1 (backend): public `signUp` mutation + enforcement of `active` in loan creation + open-loan guard on user deletion. Part 2 (frontend): `/cadastro` page + signup route handler. Part 3 (frontend, after PR #28 merges): Actions column (revoke/reactivate/delete) on the operator users list.

**Tech Stack:** NestJS + Prisma + GraphQL code-first; Next.js 16 App Router, react-hook-form + zod, vitest.

**Spec:** `docs/superpowers/specs/2026-07-02-self-signup-and-user-management-design.md`

## Global Constraints

- Same as the previous plan: branch off `dev`, PR to `dev` in English without co-authors; TDD; backend battery = `npx tsc --noEmit -p tsconfig.build.json` + `yarn lint:check` + `yarn build` + `yarn test` + `yarn test:e2e`; frontend battery = `npx tsc --noEmit` + `yarn lint` (0 errors) + `yarn build` + `yarn test`.
- Password criteria regex: `/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/`, 6–32 chars.

---

# Part 1 — Backend (`feat/self-signup-and-user-revocation`)

### Task 1: LoanService.create validates the borrower

**Files:**
- Modify: `src/loan/application/loan.service.ts` (create)
- Test: `src/loan/application/loan.service.spec.ts`

**Interfaces:**
- Produces: `create` throws `NotFoundException` when the user does not exist / is soft-deleted; `BadRequestException` when `user.active === false`.

- [ ] **1.1 Failing tests** (mock style already in the spec; `mockPrisma.user.findFirst` must be added to the mock object):

```ts
it('rejects a loan for a revoked (inactive) user', async () => {
  mockPrisma.copy.findFirst.mockResolvedValue({ id: 1, status: CopyStatus.AVAILABLE });
  mockPrisma.user.findFirst.mockResolvedValue({ id: 1, active: false });

  await expect(service.create(createInput)).rejects.toThrow(BadRequestException);
  expect(mockPrisma.$transaction).not.toHaveBeenCalled();
});

it('rejects a loan for a nonexistent user', async () => {
  mockPrisma.copy.findFirst.mockResolvedValue({ id: 1, status: CopyStatus.AVAILABLE });
  mockPrisma.user.findFirst.mockResolvedValue(null);

  await expect(service.create(createInput)).rejects.toThrow(NotFoundException);
});
```

  Existing create tests get `mockPrisma.user.findFirst.mockResolvedValue({ id: 1, active: true })` in their arrange step.
- [ ] **1.2** RED → **1.3 Implement** in `create`, after the copy checks:

```ts
const user = await this.prisma.user.findFirst({
  where: { id: input.userId, deletedAt: null },
});
if (!user) throw new NotFoundException(`User #${input.userId} not found`);
if (!user.active) {
  throw new BadRequestException(
    `User #${input.userId} is revoked and cannot borrow`,
  );
}
```

- [ ] **1.4** GREEN (whole loan.service spec) → **1.5 Commit** `feat: reject loans for revoked or missing users`.

### Task 2: UserService.remove blocks users with open loans

**Files:**
- Modify: `src/user/application/user.service.ts` (remove)
- Test: `src/user/application/user.service.spec.ts`

**Interfaces:**
- Produces: `remove` throws `ConflictException` when an open loan exists (`return: null, deletedAt: null`).

- [ ] **2.1 Failing tests** (add `loan: { findFirst: jest.fn() }` to mockPrisma):

```ts
it('blocks deletion when the user has an open loan', async () => {
  mockPrisma.user.findFirst.mockResolvedValue({ id: 1 });
  mockPrisma.loan.findFirst.mockResolvedValue({ id: 7 });

  await expect(service.remove(1)).rejects.toThrow(ConflictException);
  expect(mockPrisma.user.update).not.toHaveBeenCalled();
});

it('soft-deletes when all loans are returned', async () => {
  mockPrisma.user.findFirst.mockResolvedValue({ id: 1 });
  mockPrisma.loan.findFirst.mockResolvedValue(null);
  mockPrisma.user.update.mockResolvedValue({ id: 1 });

  expect(await service.remove(1)).toBe(true);
});
```

- [ ] **2.2** RED → **2.3 Implement** in `remove`, before the update:

```ts
const openLoan = await this.prisma.loan.findFirst({
  where: { userId: id, deletedAt: null, return: null },
});
if (openLoan) {
  throw new ConflictException(
    `User #${id} has open loans; register the return first`,
  );
}
```

- [ ] **2.4** GREEN → **2.5 Commit** `feat: block deleting users with open loans`.

### Task 3: public signUp mutation

**Files:**
- Create: `src/auth/presentation/graphql/sign-up.input.ts`
- Modify: `src/auth/application/auth.service.ts`, `src/auth/presentation/auth.resolver.ts`, `src/auth/auth.module.ts`, `src/user/user.module.ts` (export UserService)
- Test: `src/auth/application/auth.service.spec.ts`

**Interfaces:**
- Produces: `signUp(input: SignUpInput!): AuthToken!` — no guard. `SignUpInput`: cpf, fullName, username, email, password (CreateUserInput rules), phone?.

- [ ] **3.1 Failing tests** (provide `UserService` in the auth spec module with a mock `{ create: jest.fn() }`):

```ts
describe('signUp', () => {
  it('creates a STUDENT account with a generated matricula and returns tokens', async () => {
    mockUserService.create.mockResolvedValue({
      id: 10, email: 'novo@test.com', role: UserRole.STUDENT, mustChangePassword: false,
    });

    const result = await service.signUp({
      cpf: '111.111.111-11', fullName: 'Novo Usuário', username: 'novo',
      email: 'novo@test.com', password: 'Secure@1',
    });

    const input = mockUserService.create.mock.calls[0][0];
    expect(input.matricula).toMatch(/^A[0-9A-Z]+$/);
    expect(input.matricula.length).toBeLessThanOrEqual(10);
    expect(input.mustChangePassword).toBeUndefined();
    expect(result.accessToken).toBe('signed_token');
    expect(result.entityType).toBe('user');
    expect(result.mustChangePassword).toBe(false);
  });

  it('retries with a fresh matricula on unique collision', async () => {
    mockUserService.create
      .mockRejectedValueOnce(
        new Prisma.PrismaClientKnownRequestError('conflict', { code: 'P2002', clientVersion: 'x' }),
      )
      .mockResolvedValue({ id: 10, email: 'novo@test.com', role: UserRole.STUDENT });

    await service.signUp({ /* same input */ });

    expect(mockUserService.create).toHaveBeenCalledTimes(2);
  });
});
```

- [ ] **3.2** RED → **3.3 Implement:**
  - `sign-up.input.ts`: `@InputType() SignUpInput` — cpf/fullName/username/email/password/phone with the same decorators as `CreateUserInput` (copy them; no matricula/role/mustChangePassword fields).
  - `user.module.ts`: add `exports: [UserService]`.
  - `auth.module.ts`: add `UserModule` to imports.
  - `auth.service.ts`:

```ts
async signUp(input: SignUpInput): Promise<AuthToken> {
  const attempt = () =>
    this.userService.create({ ...input, matricula: generateMatricula() });
  let user: Awaited<ReturnType<typeof attempt>>;
  try {
    user = await attempt();
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      user = await attempt(); // fresh timestamp, one retry
    } else {
      throw err;
    }
  }
  return this.generateTokens({
    sub: user.id, email: user.email, role: user.role,
    entityType: 'user', mustChangePassword: false,
  });
}
// helper (module scope): const generateMatricula = () => `A${Date.now().toString(36).toUpperCase()}`
```

  - `auth.resolver.ts`: `@Mutation(() => AuthToken) signUp(@Args('input') input: SignUpInput)` — no guard.
- [ ] **3.4** GREEN → **3.5 Commit** `feat: add public signUp mutation`.

### Task 4: e2e + battery + PR

**Files:**
- Modify: `test/auth.e2e-spec.ts`, `test/loan.e2e-spec.ts` (or wherever loan e2e lives)

- [ ] **4.1 e2e signUp**: mutation `signUp` with valid input → returns accessToken, entityType 'user', mustChangePassword false; `me` query with that token returns the STUDENT account with a matricula starting with 'A'. Duplicate email → error.
- [ ] **4.2 e2e revoked loan**: seed user with `active: false` (extend `seedUser` override), operator creates loan → error matching /revoked/.
- [ ] **4.3 Full battery** (tsc, lint:check, build, test, test:e2e) → push → PR `feat: public self-signup and user revocation enforcement`.

---

# Part 2 — Frontend signup (`feat/user-signup`)

### Task 5: signup validator

**Files:**
- Create: `src/app/cadastro/validators/signup.ts` (+ `.test.ts`)

**Interfaces:**
- Produces: `signupSchema` — cpf/fullName/username/email/password (same rules and maxLengths as the operator user validator) + `confirmPassword` with `.refine` equality (message on confirmPassword) + phone optional/`''`.

- [ ] **5.1** RED tests (valid passes; weak password fails; mismatch fails on confirmPassword; missing cpf fails) → **5.2 Implement** → **5.3** GREEN → commit `feat: add signup validator`.

### Task 6: /api/auth/signup route handler

**Files:**
- Create: `src/app/api/auth/signup/route.ts` (+ `.test.ts`)

**Interfaces:**
- Consumes: backend `signUp` mutation returning `{ accessToken refreshToken entityType role mustChangePassword }`.
- Produces: `POST { cpf, fullName, username, email, password, phone? }` → sets both auth cookies (same attributes as login route), returns `{ ok: true, entityType }`; GraphQL error → 400/409 passthrough message.

- [ ] **6.1** RED tests (success sets both cookies + ok body; duplicate-email GraphQL error → 400 with message; no fetch on malformed body is NOT required) → **6.2 Implement** (mirror `login/route.ts`; raw mutation string; no bearer needed) → **6.3** GREEN → commit `feat: add signup route handler`.

### Task 7: /cadastro page + login link

**Files:**
- Create: `src/app/cadastro/page.tsx`, `src/app/cadastro/components/SignupForm.tsx` (+ `.test.tsx`)
- Modify: `src/app/login/page.tsx` (link "Criar conta")

- [ ] **7.1** RED tests (renders 6 inputs; mismatch shows 'As senhas não conferem' without fetch; valid submit POSTs `/api/auth/signup` without confirmPassword in body and navigates to `/minha-area`; server error shown via role=alert) → **7.2 Implement** (login-page pattern: rhf + zodResolver + serverError; success `router.push('/minha-area')` + `router.refresh()`; pt-BR labels: CPF, Nome completo, Nome de usuário, Email, Senha, Confirmar senha, Telefone (opcional)) → **7.3** GREEN.
- [ ] **7.4** Login page: under the submit button, `<p>` with `Não tem conta? <Link href="/cadastro">Criar conta</Link>`.
- [ ] **7.5** Full battery → push → PR `feat: public account signup page`.

---

# Part 3 — Frontend operator management (`feat/operator-user-management`)

> Branch off `dev` AFTER PR #28 is merged (needs `/operator/users`).

### Task 8: GQL documents + types

**Files:**
- Modify: `src/gql/mutations/users.gql`, `src/gql/__generated__/graphql.ts`

- [ ] **8.1** Documents (AST via the `graphql.parse` scratch-script pattern):

```graphql
mutation SetUserActive($id: Int!, $active: Boolean!) {
  setUserActive(id: $id, active: $active) { id active }
}

mutation RemoveUser($id: Int!) {
  removeUser(id: $id)
}
```

  Types: `SetUserActiveMutation = { setUserActive: { id: number, active: boolean } }`, `RemoveUserMutation = { removeUser: boolean }` + variables + `SetUserActiveDocument`/`RemoveUserDocument`.
- [ ] **8.2** `npx tsc --noEmit` → commit `feat: add SetUserActive and RemoveUser documents`.

### Task 9: UsersTable actions

**Files:**
- Create: `src/app/(operator)/operator/users/components/UsersTable.tsx` (+ `.test.tsx`)
- Modify: `src/app/(operator)/operator/users/page.tsx` (render `<UsersTable users={...} />` instead of the inline table)

**Interfaces:**
- Produces: `<UsersTable users={UsersPageQuery['users']['items']} />` — client component; the server page keeps fetching/pagination.

- [ ] **9.1** RED tests (mock useMutation/useRouter): renders rows; active user shows "Revoke", inactive shows "Reactivate"; clicking Revoke calls setUserActive with `{ id, active: false }`; Delete asks `confirm()` (stub `window.confirm`) and calls removeUser; mutation rejection (`new Error('User #1 has open loans...')`) renders the message.
- [ ] **9.2 Implement** — move the existing `<table>` from the server page into `UsersTable` ('use client'), add Actions column: Revoke/Reactivate (text button, `router.refresh()` after) and Delete (red text button, `confirm()`, error state shown above the table). Keep role/status badges as-is.
- [ ] **9.3** GREEN → **9.4** Full battery → push → PR `feat: operator revoke and delete user actions`.

---

## Self-review notes

- Spec coverage: Part 1 §1↔Task 3, §2↔Task 1, §3↔Task 2 (+ Task 4 e2e); Part 2 §1-3↔Tasks 5-7; Part 3 §1-2↔Tasks 8-9.
- Type consistency: `signUp` reuses `AuthToken` from the mustChangePassword feature (already in dev after PR #46); frontend signup route reuses the login cookie contract.
- Part 3's server page keeps `searchParams` pagination; only the table moves to the client component.
