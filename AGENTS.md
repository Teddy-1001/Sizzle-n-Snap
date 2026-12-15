<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project: Sizzle-n-Snap

Campus hangouts platform. Next.js 16 (App Router, Turbopack) + TypeScript + Tailwind v4 + MongoDB via Mongoose 9.

### Commands

- `npm run dev` — dev server (user usually runs this on :3000)
- `npm run build` / `npx tsc --noEmit` / `npx eslint` — verification; run all three after changes
- `npm run seed` — seeds admin + sample events into local MongoDB (Node's native TS support; script must use relative `.ts` imports, not `@/`)

### Conventions

- `proxy.ts` (not middleware.ts) for optimistic auth redirects — real auth is in `lib/auth/dal.ts` (`requireUser`/`requireAdmin`) and enforced inside every server action.
- `cookies()`/`params`/`searchParams` are async in Next 16.
- Server actions in `lib/actions/`, queries in `lib/queries.ts`, models in `lib/models/` (note: models import constants via relative `../constants.ts` so `scripts/seed.ts` can run under plain Node).
- Capacity is atomic: never read-then-write `confirmedCount`; use `findOneAndUpdate` with `$expr: { $lt: ["$confirmedCount", "$capacity"] }`.
- Mongoose 9: use `returnDocument: "after"`, not `{ new: true }`.
- Env vars documented in `.env.example`; dev secrets live in `.env.local` (gitignored).
