# Webscale.id Internal Starter System

Foundation for building Webscale.id customer projects: shared core, reusable modules, three starters, a project generator, and a Claude Code instruction system.

## Requirements

- Node.js ≥ 22.12 (24 LTS recommended)
- Bun ≥ 1.4
- Git

## Quick start

```bash
bun install
bun run check
```

## Contents

| Path | Purpose |
|---|---|
| `core/` | Framework-agnostic foundation: errors, API envelope, validation, env, SEO, utils, design tokens, shared configs |
| `modules/` | Reusable feature modules |
| `starters/marketing-website` | Astro + Tailwind: company profile, landing page, portfolio |
| `starters/web-application` | Next.js + shadcn/ui + Prisma + Supabase Auth: dashboards, CRUD, RBAC |
| `starters/ecommerce` | Next.js + shadcn/ui + Prisma: catalog, cart, checkout, orders |
| `generator/` | `create-webscale` CLI for new customer projects |
| `docs/` | Architecture, standards, workflow, module guide, token optimization |
| `.claude/skills/` | Claude Code task workflows |

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Repo structure, tooling, core, root docs | done |
| 2 | Marketing website starter | pending |
| 3 | Web application starter | pending |
| 4 | E-commerce starter | pending |
| 5 | Claude Code skills and CLAUDE.md hierarchy | pending |
| 6 | Project generator | pending |

See `docs/architecture.md` for design decisions.
