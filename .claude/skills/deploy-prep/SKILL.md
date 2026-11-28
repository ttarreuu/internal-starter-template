---
name: deploy-prep
description: Prepare and verify a production deployment. Checks build, env vars, migrations, Supabase settings, and produces a go/no-go list. Use when asked to deploy, prepare a release, go live, or check production readiness.
---

# Deployment preparation

The checklist lives in `docs/deployment.md`. Read it, then do what can be verified from here:

1. **Build passes:** run the `run-tests` skill steps (lint, typecheck, test, build).
2. **Env completeness:** compare variable names in `.env.example` with those read in code (`src/env.ts`, `astro.config.mjs`, `process.env.` / `import.meta.env.` usages). Report any missing from `.env.example` and any `NEXT_PUBLIC_*`/`PUBLIC_*` that looks secret.
3. **Migrations (Next.js):** list `prisma/migrations/*`; check that every `CREATE TABLE` has a matching `ENABLE ROW LEVEL SECURITY`; check for destructive changes (`DROP`, `ALTER … TYPE`, `NOT NULL` without default) and flag them.
4. **Config to set by hand:** list the host settings from `docs/deployment.md` that can't be checked from code (Supabase URLs, email templates, gateway webhook, domain).
5. **Uncommitted work:** `git status` must be clean, or call it out.

## Output

A short table: item · status (ok / action needed / can't verify here) · what to do. End with a one-line go/no-go. Don't deploy or run migrations against production yourself unless the user explicitly asks.
