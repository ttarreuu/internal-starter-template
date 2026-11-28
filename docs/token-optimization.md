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

## Writing docs Claude reads

- Tables and bullet lists, not prose.
- State file paths explicitly; Claude then reads only that file.
- Point to one reference implementation (e.g. `src/features/projects/`) instead of explaining a pattern in words.
- Keep examples short and correct. A wrong example costs more than no example.
- Don't paste generated code, schemas or config into docs; link the file.

## Prompting habits for developers

- Name the files or feature: "add a `status` filter to `src/features/projects/service.ts`" beats "add filtering".
- Use the skills (`/new-crud invoices`) so Claude follows the reference pattern without exploring.
- One task per session; `/clear` between unrelated tasks.
- Ask for a plan first on large changes; approve it, then implement.
- Don't let Claude read `node_modules`, lockfiles, `.next/`, `src/generated/` (Prisma client) or build output.

## Repo hygiene that saves tokens

- Small files with one responsibility: Claude reads 80 lines instead of 800.
- Reference implementation per pattern, kept up to date.
- Generated files are gitignored so they don't show up in searches.
- Markdown is excluded from Prettier: aligned tables can double a file's token count.
