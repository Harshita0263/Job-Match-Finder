# JobMatch

JobMatch helps people discover relevant openings across multiple job sources and understand why each role may or may not be a strong fit.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/jobmatch/src/App.tsx` — frontend routes and app shell
- `artifacts/jobmatch/src/pages/home.tsx` — search and ranked results experience
- `artifacts/jobmatch/src/pages/job-detail.tsx` — job detail and match explanation
- `artifacts/jobmatch/src/components/jobmatch-ui.tsx` — shared JobMatch UI components
- `artifacts/api-server/src/routes/jobs.ts` — search, scoring, job detail, and source endpoints
- `artifacts/api-server/src/routes/job-data.ts` — curated multi-source job feed
- `artifacts/api-server/src/routes/live-jobs.ts` — provider-ready live search endpoint
- `artifacts/api-server/src/lib/job-data/` — provider interface, server-only configuration, and demo fallback service
- `lib/api-spec/openapi.yaml` — source of truth for API contracts
- `artifacts/jobmatch/src/index.css` — JobMatch visual tokens and global styles

## Architecture decisions

- Search and match scoring happen on the API server so the score logic is consistent for every client.
- Each result includes match reasons and skill gaps instead of presenting the hiring estimate as a black box.
- The first release uses a curated multi-source feed with source metadata so the UX works before live job-board connectors are added.
- The frontend consumes generated React Query hooks from the OpenAPI contract.
- The live provider boundary is server-only; the frontend never receives provider credentials.
- `GET /api/jobs/live-search` accepts `role`, `location`, and `jobType`, queries TheirStack, and returns an explicit demo-fallback status when live data is unavailable or empty.

## Product

- Search by role, interests, skills, location, experience, work style, salary, source, and sort order.
- Rank openings with a match score and estimated hiring chance.
- Explain strengths and gaps for every opening.
- Browse jobs by source and open an external application handoff.

## User preferences

- Prefer a warm, human career-search experience over a generic admin dashboard.

## Gotchas

- Re-run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI change.
- Use the managed workflows for preview; the web app requires the workflow-provided `PORT` and `BASE_PATH`.
- Do not add scraping logic; future live listings must come from an official job-data API through the provider adapter.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
