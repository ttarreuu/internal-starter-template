# Token Optimization for Claude Code

How this repo (and every generated project) keeps Claude Code sessions focused and cheap.

## Instruction hierarchy (progressive disclosure)

| Level | File | Loaded |
|---|---|---|
| 1 | root `CLAUDE.md` | every session (keep under ~60 lines) |
| 2 | `starters/<name>/CLAUDE.md` | automatically when Claude works in that directory |
| 3 | `modules/<name>/README.md` | only when the task touches that module |
| 4 | `docs/*.md` | only for architectural / cross-cutting work |
| task | `.claude/skills/<skill>/SKILL.md` | only when the skill is invoked or matches the task |

Rule: each fact has **one** home. Other files link to it instead of repeating it.

## Budgets (measured; keep them)

| Context | Loaded every session | Limit |
|---|---|---|
| This repo | root `CLAUDE.md` (~0.8k tokens) + the starter's `CLAUDE.md` when working in it (~0.9k) | ≤ 60 lines each |
| Generated project | project `CLAUDE.md` (~0.9k) + skill descriptions (~0.5k) | same |
| A skill body | only when used | ≤ ~800 tokens; link reference files instead of pasting code |

Skill `description` lines are always in context (for matching), so keep them to one sentence of *what* + one of *when*.

## Keeping instructions correct

`bun run docs:check` (part of `bun run check`) fails when a CLAUDE.md, skill, doc or README mentions a file path that doesn't exist. Write full paths (`src/features/orders/service.ts`, not `features/orders/service.ts`) so the check and Claude can resolve them without searching.

## Writing docs Claude reads

- Tables and bullet lists, not prose.
- State file paths explicitly; Claude then reads only that file.
- Point to one reference implementation (e.g. `src/features/projects/`) instead of explaining a pattern in words.
- Keep examples short and correct. A wrong example costs more than no example.
- Don't paste generated code, schemas or config into docs; link the file.

## Prompting habits for developers

- Name the files or feature: "add a `status` filter to `src/features/projects/service.ts`" beats "add filtering".
- Use the skills (e.g. `/new-crud` then "for invoices") so Claude follows the reference pattern without exploring.
- One task per session; `/clear` between unrelated tasks.
- Ask for a plan first on large changes; approve it, then implement.
- Don't let Claude read `node_modules`, lockfiles, `.next/`, `src/generated/` (Prisma client) or build output.

## Repo hygiene that saves tokens

- Small files with one responsibility: Claude reads 80 lines instead of 800.
- Reference implementation per pattern, kept up to date.
- Generated files are gitignored so they don't show up in searches.
- Markdown is excluded from Prettier: aligned tables can double a file's token count.
