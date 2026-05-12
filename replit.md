# WorkSphere

AI-powered Employee Management Platform with role-based access, 3 switchable themes, and full HR workflows.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/worksphere run dev` — run the frontend (port 22222, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + shadcn/ui + Tailwind CSS + Recharts + Framer Motion + wouter routing
- API: Express 5 + Pino logging
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/worksphere/` — React+Vite frontend
- `artifacts/api-server/` — Express API server
- `lib/db/src/schema/index.ts` — database schema (source of truth)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — auto-generated React Query hooks + Zod schemas
- `artifacts/worksphere/src/index.css` — all 3 CSS themes (Enterprise, Glassmorphic, Funky)
- `artifacts/worksphere/src/pages/` — all page components

## Architecture decisions

- Contract-first API: OpenAPI spec drives codegen; never write API hooks by hand.
- Base64 token auth: `{id}:{email}` encoded, stored in `localStorage` as `worksphere-token`.
- Theme system: ThemeContext adds `theme-enterprise` / `theme-glassmorphic` / `theme-funky` class to `<html>`; CSS custom properties cascade per-theme.
- All mutations use `mutateAsync({ data: {...} })` pattern from Orval-generated hooks.
- `getGetMeQueryKey()` must be explicitly passed to `useGetMe` query options (Orval constraint).

## Product

WorkSphere is a full-stack HR & employee management platform with:

- **Dashboard** — KPI summary cards, weekly analytics chart, recent activity feed
- **Employees** — searchable list with department filter; full profile pages with activity log
- **Tasks Kanban** — drag-free kanban by status (pending/ongoing/completed/cancelled); create/update/delete
- **Leave Management** — submit, approve/reject, delete requests; balance summary cards; status filters
- **Attendance** — clock in/out for today; full attendance log table; stats cards
- **Analytics** — productivity scores bar chart + table; department radar; leave trends area chart
- **AI Insights** — burnout risk assessment, workload balance, productivity insights (all AI-generated)
- **Notifications** — real-time notification feed; mark read individually or all at once
- **Settings** — profile display, visual theme picker, permission matrix

### Roles
- `admin` — full access (admin@worksphere.com / admin123)
- `hr_manager` — can approve leaves, manage employees (hr@worksphere.com / hr123)
- `team_lead` — can manage tasks
- `employee` — view-only on most sections

### Themes
- **Enterprise** — clean slate/white corporate dashboard
- **Glassmorphic** — dark aurora gradients, glass-morphism cards, cyan/purple neon accents
- **Funky** — warm crimson sidebar, orange/pink accents, gamified energy

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Never run `pnpm dev` at workspace root — use `restart_workflow` or the workflow panel.
- Verify artifacts with `pnpm --filter @workspace/<slug> run typecheck`, not `build` (build requires PORT env var).
- After editing OpenAPI spec, always run codegen before editing frontend hooks.
- `markAllNotificationsRead` takes no argument (`mutateAsync()` not `mutateAsync({})`).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
