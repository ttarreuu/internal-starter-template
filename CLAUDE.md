# Webscale Internal Starter System

Monorepo that produces customer projects. Not a customer project itself.
Bun workspaces · TypeScript 6 · Node ≥ 22.12.

## Layout

| Path | What | Read its docs when |
|---|---|---|
| `core/` | `@webscale/core`: framework-agnostic errors, API envelope, Zod helpers, env, SEO, utils, design tokens, shared configs | changing shared foundations |
| `modules/` | `@webscale/modules`: reusable feature modules (auth, rbac, audit-log, …) | working on a module → `modules/<name>/README.md` |
| `starters/<name>/` | Copyable starter apps, each with its own `CLAUDE.md` | working inside a starter |
| `generator/` | `create-webscale` CLI that copies a starter into a customer project | changing project generation |
| `docs/` | Long-form docs (index below) | only when the task needs it |
| `.claude/skills/` | Task workflows (new page, CRUD, endpoint, module, review, deploy) | invoked per task |

## Rules (always apply)

1. Reuse before writing: check `core/src/*` and `modules/*` first. Promote code to core only when 2+ starters need it.
2. `core/` must stay framework-agnostic: no React, Astro, Next or Prisma imports.
3. Validate every external input with Zod (`parseInput`, `parseJsonBody` from `@webscale/core/validation`).
4. Throw `AppError` in services; return responses via `handleApi` / `apiSuccess` / `apiError` (`@webscale/core/api`).
5. Secrets only through env vars, validated with `createEnv`. Every new var goes into the package's `.env.example`.
6. Money is an integer in minor units (`formatMoney` for display). Never floats.
7. No new dependency without a stated reason in the PR or commit message.
8. Business logic lives in services/modules, not in UI components or route files.
9. Starters are copied into customer projects: everything a starter needs must be inside it, `core/` or `modules/`.

## Commands (repo root)

```bash
bun install
bun run check        # lint + typecheck + test, all workspaces
bun run format       # prettier
```

## Docs index (read on demand)

- `docs/architecture.md`: layers, dependency rules, how vendoring into customer projects works
- `docs/coding-standards.md`: naming, file layout, error/validation/testing conventions
- `docs/development-workflow.md`: branch/commit flow, where each task type starts
- `docs/module-guide.md`: module contract and how to create or consume one
- `docs/token-optimization.md`: how to keep Claude Code sessions cheap in this repo
