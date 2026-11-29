# Webscale Internal Starter System

Monorepo that produces customer projects. Not a customer project itself.
Bun workspaces · TypeScript 6 · Node ≥ 22.12. Every starter is Next.js 16 (App Router) + React 19 + Tailwind 4: there is no other web framework.

## Layout

| Path | What | Read its docs when |
|---|---|---|
| `core/` | `@webscale/core`: framework-agnostic errors, API envelope, Zod helpers, env, SEO, utils, design tokens, shared configs | changing shared foundations |
| `modules/` | `@webscale/modules`: reusable feature modules (auth, rbac, audit-log, …) | working on a module → `modules/<name>/README.md` |
| `starters/<name>/` | Copyable starter apps, each with its own `CLAUDE.md` | working inside a starter |
| `generator/` | `create-webscale` CLI that copies a starter into a customer project | changing project generation |
| `docs/` | Long-form docs (index below) | only when the task needs it |
| `.claude/skills/` | Shared skills (copied into every generated project) + repo-only `new-module` | invoked per task |

## Which starter

| Project | Starter | Adds on top of Next.js |
|---|---|---|
| Company profile, landing page, portfolio, personal brand, restaurant/hotel, property, other content sites | `starters/marketing-website` | static pages, JSON content, contact form; no DB/auth |
| Online store | `starters/ecommerce` | Prisma + Supabase Auth, cart, checkout, payments, admin |
| SaaS, CRM, dashboard, internal system | `starters/web-application` | Prisma + Supabase Auth, RBAC, CRUD, audit log, notifications |

Shared conventions: `src/app` routes, `@/*` → `src/*`, Server Components by default, `src/env.ts` + `.env.example`, `NEXT_PUBLIC_APP_URL` = public origin, public sites (marketing, ecommerce) map `@webscale/core/seo` onto Next `Metadata` in `src/lib/seo.ts`, kebab-case files with PascalCase component exports, same scripts (`dev`, `build`, `start`, `lint`, `typecheck`, `test`). UI: the marketing starter has its own small components (no shadcn); the other two use shadcn/ui. React code never goes into `core/`.

## Rules (always apply)

1. Reuse before writing: check `core/src/*` and `modules/*` first. Promote code to core only when 2+ starters need it.
2. `core/` must stay framework-agnostic: no React, Next or Prisma imports.
3. Validate every external input with Zod (`parseInput`, `parseJsonBody` from `@webscale/core/validation`).
4. Throw `AppError` in services; return responses via `handleApi` / `apiSuccess` / `apiError` (`@webscale/core/api`).
5. Secrets only through env vars, validated with `createEnv`. Every new var goes into the package's `.env.example`.
6. Money is an integer in minor units (`formatMoney` for display). Never floats.
7. No new dependency without a stated reason in the PR or commit message.
8. Business logic lives in services/modules, not in UI components or route files.
9. Starters are copied into customer projects: everything a starter needs must be inside it, `core/` or `modules/`.

## Skills

| Skill | Where | Use for |
|---|---|---|
| `review`, `run-tests`, `deploy-prep` | `.claude/skills/` | any package / generated project |
| `new-module` | `.claude/skills/` | new shared module in `modules/` |
| `new-crud`, `new-page`, `new-api-endpoint`, `new-component` | `starters/web-application/.claude/skills/` | web app |
| `new-page`, `new-admin-crud`, `new-api-endpoint`, `add-payment-provider` | `starters/ecommerce/.claude/skills/` | e-commerce |
| `new-page`, `new-section`, `design-review` | `starters/marketing-website/.claude/skills/` | marketing site |

Starter skills are written relative to the starter root (they become the generated project's own skills). When working on a starter in this repo, read the matching `SKILL.md` for the task.

## Commands (repo root)

```bash
bun install
bun run check        # lint + typecheck + test (all workspaces) + docs path check
bun run format       # prettier (Markdown excluded on purpose)
bun run new -- ../<dir>   # generate a customer project (never inside this repo)
```

## Docs index (read on demand)

- `docs/architecture.md`: layers, dependency rules, how vendoring into customer projects works
- `docs/coding-standards.md`: naming, file layout, error/validation/testing conventions
- `docs/development-workflow.md`: branch/commit flow, where each task type starts
- `docs/module-guide.md`: module contract and how to create or consume one
- `docs/token-optimization.md`: how to keep Claude Code sessions cheap in this repo
- `docs/deployment.md`: production checklist and hosting options
