# Functional Home + Edit Screens — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Approved scope (2026-07-03): public libraryStats query; home search wired to catalog; operator user edit screen; user profile (view + change-password link). One branch/PR each, base `dev`, executed sequentially without stopping. CI and codegen explicitly deferred.

**Goal:** Make the home's search and stats real, and close the two missing edit screens.

**Global constraints:** same as previous plans (TDD, batteries per repo — backend battery includes `yarn test:e2e`).

## PR 1 — backend `feat/library-stats`

- New `src/stats/` module: `LibraryStatsObject { publications: Int!, copies: Int!, activeReaders: Int! }`; `StatsService.get()` counting `publication`/`copy` (deletedAt null) and `user` (active, deletedAt null); public `libraryStats` query (no guards); module registered in `app.module.ts`.
- TDD: service spec (counts + where clauses) RED first; e2e: anonymous `libraryStats` returns the seeded counts shape.

## PR 2 — frontend `feat/functional-home`

- Home search: plain `<form action="/catalogo" method="get">` with `name="q"` (no JS). `catalogo/page.tsx` reads `searchParams` (Promise) and passes `initialQuery` to `CatalogClient`, which seeds its existing `useState('')`. Includes Mateus' uncommitted logging improvement in catalogo/page.tsx.
- Home stats: `LibraryStats` GQL doc + manual types; stats section renders real numbers with graceful fallback (static labels, em-dash values) when the query fails; extract presentational `StatsStrip` component (tested).
- TDD: CatalogClient initialQuery test; StatsStrip tests.

## PR 3 — frontend `feat/operator-user-edit`

- `/operator/users/[id]/edit`: server page fetches `user(id)` (new `User` GQL doc: id cpf matricula fullName username email role active phone) and renders `UserForm` extended with an edit mode (pattern of `OperatorForm`): fields prefilled, password omitted (reset flow covers it), submit calls existing `UpdateUser` with changed fields.
- `UsersTable`: "Edit" link per row (before Reset password).
- TDD: `updateUserSchema` validator spec; UserForm edit-mode specs (prefill, submit variables, no password field).

## PR 4 — frontend `feat/user-profile`

- `/minha-area/perfil`: server page, extended `MeProfile` GQL doc (cpf matricula username email fullName role phone createdAt), data list + "Alterar senha" button → `/alterar-senha`; link "Ver perfil" on the minha-área profile card.
- `/alterar-senha` copy generalized (works for voluntary changes, not only provisional).
- TDD: presentational `ProfileCard` component specs.
