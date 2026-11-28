# Webscale.id Internal Starter System

Foundation for building Webscale.id customer projects: shared core, reusable modules, three starters, a project generator, and a Claude Code instruction system.

## Requirements

- Node.js ≥ 22.12 (24 LTS recommended)
- Bun ≥ 1.4
- Git

## New customer project

```bash
bun install                                   # once, in this repo
bun run new                                   # interactive menu: type, name, folder, destination, confirm
bun run new -- ../acme-store --type ecommerce --name "Acme Store" --yes
```

Types: `marketing` (Astro company profile / landing / portfolio), `webapp` (Next.js SaaS / CRM / internal system), `ecommerce` (Next.js store). The result is an independent repo with its own `CLAUDE.md`, skills, docs and vendored foundation. See `generator/README.md`.

## Working on the starter system

```bash
bun install
bun run check        # lint, format, typecheck, tests (all packages), docs path check
bun run build        # production build of all three starters
```

Start with `CLAUDE.md` (rules + index) and `docs/development-workflow.md`.

## Contents

| Path | Purpose |
|---|---|
| `core/` | Framework-agnostic foundation: errors, API envelope, validation, env, SEO, utils, design tokens, shared configs |
| `modules/` | Reusable feature modules: auth, rbac, audit-log, notification, payment, inventory |
| `starters/marketing-website` | Astro + Tailwind: company profile, landing page, portfolio |
| `starters/web-application` | Next.js + shadcn/ui + Prisma + Supabase Auth: dashboards, CRUD, RBAC, audit, notifications |
| `starters/ecommerce` | Next.js + shadcn/ui + Prisma + Supabase Auth: catalog, cart, checkout, payments, orders, admin |
| `generator/` | `create-webscale` CLI for new customer projects |
| `docs/` | Architecture, standards, workflow, module guide, token optimization, deployment |
| `.claude/skills/` | Claude Code skills (starter-specific skills live in each starter) |

## Status

| Phase | Scope | Status |
|---|---|---|
| 1 | Repo structure, tooling, core, root docs | done |
| 2 | Marketing website starter | done |
| 3 | Web application starter | done |
| 4 | E-commerce starter | done |
| 5 | Claude Code skills and CLAUDE.md hierarchy | done |
| 6 | Project generator | done |

Known gaps (by design, add per project): live verification against a real Supabase project, product image upload, payment gateway implementations (guide in `modules/payment/README.md`), publishing the generator for `bun create`.

See `docs/architecture.md` for design decisions.
