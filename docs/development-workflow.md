# Development Workflow

## Two kinds of work

| Working on | Where | Result |
|---|---|---|
| The starter system (this repo) | `core/`, `modules/`, `starters/`, `generator/` | Better starting point for future projects |
| A customer project | A generated project (separate repo) | Customer deliverable |

Customer-specific code never goes into this repo. If something built for a customer is reusable, port a generic version back here in its own PR.

## New customer project

```bash
cd ~/projects                                   # outside this repo
bun /path/to/webscale-internal/generator/src/index.ts
# or, after `cd generator && bun link` once:
create-webscale
```

The CLI shows an interactive menu (website type, customer / project name, folder name, destination, then a summary to confirm), installs dependencies and makes the first commit (skip with `--no-install` / `--no-git`), then prints the next steps (env, database). Details: `generator/README.md`.

Then create the customer's GitHub repo and push. Open the project in Claude Code: its `CLAUDE.md` and `.claude/skills/` are ready.

## Changing this repo

1. Branch from `main`: `feat/<scope>-<short-desc>`.
2. Make the change in the lowest layer that makes sense (core → modules → starter).
3. `bun run check` at the root must pass. For starters, also `bun run build` inside the starter.
4. Update the doc that owns the topic (see the index in the root `CLAUDE.md`). Don't duplicate it elsewhere.
5. Conventional commit, PR, review (`/review` skill or a teammate).

## Task → skill

| Task | Skill (starter) | Reference implementation |
|---|---|---|
| New page | `new-page` (all) | marketing `src/pages/portfolio/[slug].astro`, web app `src/app/(app)/dashboard/page.tsx` |
| Reusable component | `new-component` (web app), `new-section` (marketing) | `src/components/data-table.tsx`, `src/components/sections/Pricing.astro` |
| CRUD resource | `new-crud` (web app), `new-admin-crud` (e-commerce) | `src/features/projects/`, `src/features/catalog/admin.ts` |
| API endpoint | `new-api-endpoint` (web app, e-commerce) | `src/app/api/projects/route.ts` |
| Payment gateway | `add-payment-provider` (e-commerce) | `modules/payment/README.md` |
| Shared module | `new-module` (this repo only) | `modules/payment/` |
| Visual / responsive check | `design-review` (marketing) | screenshots at 375/768/1280 |
| Code review | `review` | the diff |
| Tests / verification | `run-tests` | package scripts |
| Deployment prep | `deploy-prep` | `docs/deployment.md` |

Skills are invoked with `/<skill-name>` or picked up automatically when the request matches their description.
