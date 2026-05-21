# BiblioParus

A full-stack academic knowledge platform for storing, structuring, and discussing exam preparation materials — styled as a maritime "digital sea library."

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM (lib/db)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in lib/api-spec)
- Frontend: React + Vite + Wouter (routing), shadcn/ui + TailwindCSS, framer-motion, recharts, zustand
- Auth: JWT stored in localStorage as `bp_token`
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source-of-truth OpenAPI spec
- `lib/db/src/schema/` — Drizzle ORM schema (users, subjects, materials, comments, bookmarks, ratings)
- `lib/api-client-react/src/` — generated React Query hooks + Zod schemas (do not edit manually)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, users, subjects, materials, comments, bookmarks, tags, stats)
- `artifacts/api-server/src/middlewares/auth.ts` — JWT auth + optional auth middleware
- `artifacts/biblioparus/src/pages/` — React pages (landing, login, register, dashboard + commented-out advanced pages)
- `artifacts/biblioparus/src/hooks/use-auth.ts` — Zustand auth store

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed hooks and Zod schemas used by both client and server.
- JWT stored in localStorage; custom fetch adapter reads it via `setAuthTokenGetter` from `@workspace/api-client-react/custom-fetch`.
- `lib/api-client-react/package.json` has three sub-path exports: `.`, `./custom-fetch`, `./generated` — all three must stay in sync.
- `optionalAuthMiddleware` on public routes lets anonymous users browse materials while logged-in users get personalized data.
- Roles: `student`, `teacher`, `admin` — enforced server-side via middleware.

## Product

- Landing page: stats, trending/recent materials, subject breakdown chart
- Auth: register with role selection (student/teacher), login with JWT
- Dashboard: personal stats, recent materials, bookmarks
- Materials: browse by subject, difficulty, tags; full-text content with comments and ratings
- Bookmarks: save materials for later
- Subjects: organized curriculum categories

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Pages in `artifacts/biblioparus/src/pages/` use `export default`. The barrel `pages/index.ts` must re-export them as named exports: `export { default as PageName } from "./page"`.
- Do not run `pnpm dev` at workspace root — use workflows or `--filter`.
- After changing the OpenAPI spec, always run codegen: `pnpm --filter @workspace/api-spec run codegen`.
- The Recharts "width/height 0" warning on initial load is benign — resolves after layout completes.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Seed data: 3 users (student@sevsu.ru, ivanov@sevsu.ru, admin@sevsu.ru — all password `password123`), 6 subjects, 8 materials, sample comments/bookmarks/ratings
