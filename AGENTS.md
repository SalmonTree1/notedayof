# AGENTS.md

## Commands (no test or lint runner exists)

- `bun run dev` starts **both** Vite (:5173) and Wrangler (:8787) via `bun run --parallel`; Vite proxies `/api` → :8787. Smoke test: `curl http://localhost:5173/api/contacts`.
- `bun run dev:api` / `bun run dev:web` run one side. Available checks: `bun run typecheck` (`tsc --noEmit`), `bun run build` (`vite build`). There is no test script, ESLint, or Prettier config.
- `bun run db:migrate:local` / `bun run db:migrate:remote` apply `migrations/*.sql`. Inspect local rows with `bunx wrangler d1 execute notedayof-db --local --command "SELECT * FROM contacts;"`.
- `migrations/0001_init.sql` has a seed `INSERT` (Maya Chen) — never re-run it as a `--file`, or you duplicate rows.

## Quirks that will bite

- Wrangler entrypoint is `worker/src/index.ts` (`main` in `wrangler.toml`), D1 binding is `DB` (`notedayof-db`). `.wrangler/state/v3/d1` holds the real local database with user data — never delete `.wrangler/`.
- `tsconfig.json` `types` includes `@cloudflare/workers-types` for global `D1Database` and typed `res.json<T>()`; `worker-configuration.d.ts` is generated and gitignored (don't rely on it).
- Import Geist fonts from `geist/css/{sans,mono,pixel}.css` — `geist/font/*` uses `next/font/local` and breaks in Vite. Tailwind v4 runs through `@tailwindcss/vite` with no `tailwind.config`.
- All colors/fonts are centralized in `src/index.css`: `:root` (dark) + `[data-theme="light"]` CSS vars mapped into `@theme --color-*`. Theme is toggled via `document.documentElement.dataset.theme` and persisted under `localStorage["notedayof-theme"]`.
- `<main>` uses opacity-only `.animate-fade` on purpose: adding a `transform` animation there traps `position: fixed` popups inside `<main>`, breaking full-screen blur/backdrop. Keep animation transforms on dialog windows only.
- All popups go through `Dialog` / `DialogHeader` in `src/components/ui/dialog.tsx`; `children` is a render prop receiving `close()`, which plays the 180ms exit animation before unmount. Popups must call `close()`, not the parent's `onClose` directly.
- No React Router: `src/App.tsx` switches views on `window.location.pathname` (`/`, `/inbox`, `/settings`, `/u/:slug`). Only `/` is implemented; other routes are `Stub`, and `Inbox 03` is a static label.
- Orphaned Vite/Wrangler child processes survive killing `bun run dev` and cause `Found another Vite dev process` / `Address already in use`; check ports before starting a new dev server.

## Scope & style

- `PLAN.md` (gitignored) defines the 5 slices — read it before adding features. Slice 1 is complete: `GET`, `POST`, `DELETE /api/contacts/:id`, Home feed, add-contact modal, light/dark mode. No auth (Clerk), cron, Resend, magic-link capture, or calendar sync yet.
- `DELETE /api/contacts/:id` was intentionally pulled forward from Slice 5 into Slice 1; do not "clean it up" back to plan.
- `src/App.tsx` uses 2-space indent, double quotes, semicolons; smaller `src/components/ui/*` and `worker/src/index.ts` use single quotes without semicolons — match the file being edited.
- `TIL.md`, `PLAN.md`, and `designs/` are gitignored user files; never delete or overwrite them.

## Ownership & Collaboration Boundaries

AI executes scaffolding, boilerplate, and well-scoped diffs. The human owns architecture, data modeling, security boundaries, and product taste.

### AI MAY write freely (when asked)

- Tailwind/CSS layout, responsive breakpoints, dark/light token wiring, and presentational JSX.
- Boilerplate API plumbing (request parsing, status codes, Zod input schemas, `fetch` wrappers).
- Seed data, mock responses, localized refactors, and test/curl scripts.
- Isolated pure helper functions with clearly specified inputs and outputs.

### AI MUST pause and propose BEFORE writing (human owns)

- **Schema & SQL:** New tables, columns, indexes, foreign keys, migrations, or multi-statement transactions (`.batch()`). Explain the schema trade-offs first and wait for approval.
- **Auth, tenancy, and security:** JWT verification, `user_id` scoping on private queries, CORS, rate limiting, and anything touching `.dev.vars` or secrets.
- **State architecture & edge cases:** Client state flow (URL vs local vs server), timezones/leap years, idempotency, retries, and failure modes.
- **Scope & UX decisions:** Do not invent new routes, features, animations, or abstractions not requested.

## Working Protocol (Build Fast + Learn)

1. **Plan before multi-file edits:** For non-trivial changes, state which files will change and why in ≤5 bullets before editing.
2. **Never silently fix:** When adding or changing backend logic, leave a 2-line note explaining _what breaks_ if an input is missing, malformed, or unauthorized.
3. **One verification command:** After any backend change, print the exact `curl` command (including one bad-input check) to verify it.
4. **Update `TIL.md` only when asked**, or flag one non-obvious gotcha worth logging at the end of the turn.

## Modularity & file placement (anti-spaghetti, anti-overengineering)
- **Split only at real seams:** Keep UI rendering, API `fetch` calls, date/deep-link helpers, and Hono route handlers in separate files—not all inside `App.tsx` or `worker/src/index.ts`.
- **Target layout:**
  - `src/pages/` — one screen per file (`HomePage.tsx`, etc.) + thin local state.
  - `src/lib/` — plain functions only (`api.ts`, `dates.ts`, `links.ts`). No classes, registries, or event buses.
  - `src/components/ui/` — primitives only; keep feature-specific cards/forms next to the page until reused by 2+ screens.
  - `worker/src/routes/` — one Hono router per resource (`contacts.ts`, `pending.ts`); `worker/src/index.ts` only mounts routes and middleware.
  - `worker/src/db/` (only if needed) — raw D1 query helpers returning plain objects, no ORM/repository wrappers.
- **Rule of three (for extraction):** Do not extract a shared component or helper for a single use. Inline it first; extract only when a second screen/route needs the exact same logic.
- **Delete-friendly code:** Prefer small, boring functions with explicit props/params over clever indirection, HOCs, or config-driven renderers. If you want to rip a feature out in one `git revert` or file delete, it should live in one obvious place.
- **No barrel-file bloat:** Import directly from the module file; don't create `index.ts` re-export chains just to make imports look tidy.
