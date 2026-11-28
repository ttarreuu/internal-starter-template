---
name: new-component
description: Create a reusable UI component for the Next.js app using shadcn/ui primitives and design tokens. Use when a piece of UI is needed in more than one page or feature, or to add a missing shadcn component.
---

# New reusable component

## Decide where it goes

| Used by | Location |
|---|---|
| One feature | `src/features/<feature>/components/<name>.tsx` |
| Several features | `src/components/<name>.tsx` |
| A shadcn primitive (dialog, tabs, popover, calendar…) | `bunx shadcn@latest add <name>` → `src/components/ui/` (generated, don't hand-edit) |

Check first: `src/components/` (`data-table`, `pagination`, `url-filters`, `form`, `page-header`, `forbidden`) and `src/components/ui/` may already cover it.

## Rules

- Server Component by default. Add `'use client'` only for state, effects, event handlers or browser APIs, and keep that client part small.
- Props: exported/typed `interface`; content and data come in as props; no data fetching inside reusable components.
- Styling: Tailwind with theme tokens (`bg-primary`, `text-muted-foreground`, `border`). No hex colors. Merge classes with `cn()` from `@/lib/utils`.
- Compose shadcn primitives instead of restyling raw HTML. Variants via `class-variance-authority` only when there are 2+ real variants.
- Accessibility: labels for inputs (`FormField`), `aria-label` on icon-only buttons, keyboard-reachable controls.
- Forms: use `FormField`, `FormMessage`, `SubmitButton` from `src/components/form.tsx` with `useActionState`.

Verify with `bun run typecheck && bun run lint`.
