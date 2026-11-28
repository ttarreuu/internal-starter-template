# Web Application

Next.js business application starter: authentication, roles & permissions, dashboard, CRUD, data tables, CSV export, audit log, in-app notifications.

## Setup

1. **Supabase project** (free tier is fine): https://supabase.com/dashboard
2. Copy env and fill it in from Supabase → *Project Settings*:
   ```bash
   cp .env.example .env
   ```
   Set `INITIAL_ADMIN_EMAIL` to your own email.
3. Install and create the tables:
   ```bash
   bun install
   bun run db:deploy
   ```
4. Supabase → *Authentication → URL Configuration*: set **Site URL** to `NEXT_PUBLIC_APP_URL` and add `http://localhost:3000/**` to redirect URLs.
5. Supabase → *Authentication → Email Templates*: point links at `/auth/confirm`:
   - Confirm signup: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard`
   - Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`
6. Run it:
   ```bash
   bun run dev
   ```
   Sign up with `INITIAL_ADMIN_EMAIL`. You'll be ADMIN. Optional sample data: `bun run db:seed`.

## Roles

| Role | Can |
|---|---|
| ADMIN | everything, including user management |
| MANAGER | all projects, CSV export, audit log |
| MEMBER | read all projects; create, edit and delete **own** projects |

Change the matrix in `src/lib/rbac.ts`.

## Customizing for a customer

- Name/locale: `src/lib/app.ts`. Brand colors: `src/app/globals.css`.
- Replace the example **Projects** module with the customer's domain (e.g. Invoices, Bookings): copy `src/features/projects`, its pages and the Prisma model, then rename.
- Sidebar: `src/lib/navigation.ts`.
- Email/WhatsApp notifications: add a channel in `src/lib/notifications.ts`.

## API

JSON API with the standard envelope `{ ok, data, meta? } | { ok: false, error }`, authenticated with the session cookie:

| Method | Path | Notes |
|---|---|---|
| GET | `/api/projects?page=&pageSize=&q=&status=` | paginated, `meta` has totals |
| POST | `/api/projects` | 201 |
| GET / PATCH / DELETE | `/api/projects/:id` | PATCH accepts partial fields |
| GET | `/api/projects/export` | CSV, needs `report:export` |

## Deploy

Vercel or any Node host (`bun run build && bun run start`). Set all variables from `.env.example`. Run `bun run db:deploy` on each release before starting the new version.
