---
name: run-tests
description: Run the project's verification suite (lint, typecheck, unit tests, build) and fix failures. Use when asked to run tests, check the build, verify a change, or before committing.
---

# Run tests and checks

## Commands

Run from the project root (in the Webscale monorepo: the repo root runs every package; or `cd` into one package).

| Step | Command | Notes |
|---|---|---|
| Lint | `bun run lint` | |
| Types | `bun run typecheck` | regenerates route types (and the Prisma client in web-application / ecommerce) |
| Unit tests | `bun run test` | Vitest; one file: `bunx vitest run path/to/file.test.ts` |
| Build | `bun run build` | catches errors the type checker misses (Next.js compile, prerendering) |

In the monorepo, `bun run check` = lint + typecheck + test + docs-path check for all packages.

## Procedure

1. Run the steps in the order above; stop at the first failing step and fix it before continuing.
2. Read the **first** error, not the whole log. Pipe long output through `tail -40`.
3. Fix the cause in source code. Don't weaken a test, add `@ts-ignore`, or disable a lint rule to get green. If a test is wrong, say why before changing it.
4. Re-run the failing step, then the remaining steps.
5. Report: which steps ran, pass/fail per step, what you changed. If something couldn't run (e.g. no database), say so explicitly.

## Writing tests

- Test business rules: services with an in-memory repository (see an existing `*.test.ts` next to a `service.ts`), pricing, permissions, validation edge cases.
- Unit tests must not need a database or network. Inject dependencies instead.
