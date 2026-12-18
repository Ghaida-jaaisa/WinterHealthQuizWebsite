# Winter Health Quiz

Arabic (RTL) quiz on winter health and road safety. Next.js App Router + React 19 + Tailwind CSS v4,
hosted on Vercel, data in Supabase. GitHub is the source of truth.

## Layout

- `src/app/(frontend)/` — public quiz (`/`) and the admin area (`/studio`, `/studio/dashboard`).
- `src/app/(frontend)/quiz-actions.ts` — start/submit quiz (server actions, graded on the server).
- `src/app/(frontend)/studio/` — admin login form, auth actions, question CRUD actions, dashboard.
- `src/lib/db.ts` — server-only Supabase client (secret key). Never import it from a Client Component.
- `src/lib/admin-auth.ts` — single admin login: scrypt password check, signed HTTP-only session cookie,
  in-memory login rate limit.
- `supabase/migrations/` — database schema. RLS is on with no policies; only the server key has access.
- `scripts/payload-to-supabase.mjs` — one-off import of the old Payload exports.
- `scripts/hash-password.mjs` — generates `ADMIN_PASSWORD_HASH`.

## Rules

- One admin account from env vars. No signup, user accounts, roles, or Supabase Auth.
- All database access goes through server code with `SUPABASE_SECRET_KEY`; the browser never talks to Supabase.
- Validate every submitted field on the server; return structured errors the UI can show.
- Schema changes go in a new file under `supabase/migrations/`.
- Use Tailwind utilities in JSX; keep `styles.css` for theme tokens and global base styles.

## Environment (see `.env.example`)

`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`.

## Commands

`pnpm dev`, `pnpm build`, `npx tsc --noEmit`.
