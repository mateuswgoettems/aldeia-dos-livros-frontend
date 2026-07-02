# Self-Signup + Operator User Management (Delete / Revoke) — Design

> Approved in conversation on 2026-07-02. Scope decisions by Mateus:
> matrícula is auto-generated on self-signup; self-created accounts are born
> active; deleting a user with an open loan is blocked; "revoke" means the
> user can still log in but cannot borrow books.

## Goal

Visitors can create their own library account. Operators can delete users
and revoke them. Revocation reuses the existing `User.active` flag — the
gap today is enforcement: nothing stops a loan for an inactive (or even
nonexistent) user.

## Part 1 — Backend (`feat/self-signup-and-user-revocation`)

1. **Public `signUp(input: SignUpInput!): AuthToken!` mutation** (auth
   module, no guard — same as `login`):
   - Fields: cpf, fullName, username, email, password (same validation
     rules as `CreateUserInput`), phone (optional). No matrícula, no role,
     no mustChangePassword.
   - Matrícula auto-generated: `'A' + Date.now().toString(36).toUpperCase()`
     (≤10 chars, fits `VarChar(10)`); one retry with a fresh value on
     unique-violation.
   - Account: `role: STUDENT`, `active: true`, `mustChangePassword: false`.
   - Delegates creation to `UserService.create` (reuses conflict check +
     bcrypt hashing); returns `generateTokens(...)` so the user is logged
     in immediately. `AuthModule` imports `UserModule` (exports
     `UserService`).
   - Existing global throttler covers basic abuse.
2. **Revocation enforced in `LoanService.create`**: load the user
   (`deletedAt: null`); missing → `NotFoundException`; `active === false` →
   `BadRequestException('User #N is revoked and cannot borrow')`. Also
   fixes today's gap where a loan for a nonexistent user hits a raw FK
   error.
3. **Delete guard in `UserService.remove`**: if the user has any loan with
   `return: null, deletedAt: null`, throw
   `ConflictException('User #N has open loans; register the return first')`.
   Soft delete otherwise (unchanged).

## Part 2 — Frontend: public signup (`feat/user-signup`)

1. **Page `/cadastro`** (public, login-page visual pattern): CPF, full
   name, username, email, password + confirmation, phone (optional). Zod
   mirrors `SignUpInput` exactly (password regex, max lengths cpf 14 /
   fullName 60 / username 20 / email 80 / phone 13). pt-BR copy.
2. **Route handler `POST /api/auth/signup`**: calls the `signUp` mutation,
   sets the same two cookies as the login route (access non-HttpOnly 15min,
   refresh HttpOnly on `/api/auth/refresh` 7d), returns
   `{ ok, entityType }`. Client redirects to `/minha-area` on success.
3. **"Criar conta" link** on the login page.

## Part 3 — Frontend: operator user management (`feat/operator-user-management`)

> Depends on PR #28 (operator users list) being merged.

1. The `/operator/users` table gains an **Actions** column rendered by a
   client component (`UsersTable`, pattern of `CopyList`):
   - **Revoke / Reactivate** — calls `setUserActive(id, active)`; the
     existing Status badge reflects the result (Active/Inactive =
     revoked). No confirmation dialog (reversible).
   - **Delete** — `confirm()` dialog, calls `removeUser(id)`. A backend
     rejection (open loans) is shown inline to the operator.
2. GQL documents + hand-written types/DocumentNodes: `SetUserActive`,
   `RemoveUser`.

## Testing

TDD throughout. Backend: loan.service spec (rejects revoked / missing
user, allows active), user.service spec (remove blocked on open loan),
auth.service spec (signUp generates matrícula, born active, returns
tokens), e2e for signup + revoked-loan rejection. Frontend: zod validator
specs, signup route-handler spec (cookies), form/component specs
(rendering, validation, mutation calls, error display).

Each part is one branch → one PR to `dev`, full verification battery
(backend now includes `yarn test:e2e`).

## Out of scope

- Profile editing by the user, e-mail verification, password recovery.
- Operator editing of user data (backend `updateUser` exists; UI later).
- Blocking login for revoked users (explicitly NOT wanted — they may log
  in and see their area).
