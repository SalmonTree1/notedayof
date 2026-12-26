# note day of

## Run locally

```bash
bun install
bun run dev
```

- Frontend: http://localhost:5173 (`src/`)
- API: http://localhost:8787 (`worker/src/index.ts`), proxied at `/api`

## Database

```bash
bun run db:migrate:local    # apply migrations/*.sql to local D1
bun run db:migrate:remote   # apply to production D1
```

## Where things live

- `src/` — React + Tailwind + Geist fonts (Vite)
- `worker/src/index.ts` — Hono API + D1 binding (`wrangler.toml`)
- `migrations/` — D1 SQL migrations
