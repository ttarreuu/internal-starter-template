# Development Workflow

## Two kinds of work

| Working on | Where | Result |
|---|---|---|
| The starter system (this repo) | `core/`, `modules/`, `starters/`, `generator/` | Better starting point for future projects |
| A customer project | A generated project (separate repo) | Customer deliverable |

Customer-specific code never goes into this repo. If something built for a customer is reusable, port a generic version back here in its own PR.

## New customer project

```bash
bun create webscale            # once create-webscale is published / linked
# or, from this repo:
bun generator/src/index.ts
```

Then in the new project: `bun install`, copy `.env.example` → `.env`, follow its README.

## Changing this repo

1. Branch from `main`: `feat/<scope>-<short-desc>`.
2. Make the change in the lowest layer that makes sense (core → modules → starter).
3. `bun run check` at the root must pass. For starters, also `bun run build` inside the starter.
4. Update the doc that owns the topic (see the index in the root `CLAUDE.md`). Don't duplicate it elsewhere.
5. Conventional commit, PR, review (`/review` skill or a teammate).

## Task → starting point

| Task | Skill | First file to look at |
|---|---|---|
| New page | `new-page` | starter `CLAUDE.md` → routing section |
| Reusable component | `new-component` | starter `src/components/` |
| CRUD feature | `new-crud` | web-application `src/features/projects/` (reference implementation) |
| API endpoint | `new-api-endpoint` | `core/src/api/index.ts` |
| Business module | `new-module` | `docs/module-guide.md` |
| Code review | `review` | the diff |
| Tests | `run-tests` | package `package.json` scripts |
| Deployment prep | `deploy-prep` | `docs/deployment.md` |
