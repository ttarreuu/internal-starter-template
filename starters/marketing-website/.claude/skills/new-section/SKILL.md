---
name: new-section
description: Create a reusable section component (e.g. team, logo cloud, stats, gallery, process steps, video, map, menu, room list) for the Next.js marketing website using design tokens and the Section wrapper. Use when a page needs a content block that the existing sections don't cover.
---

# New section component

Existing sections (check first): `src/components/sections/` → navbar, footer, hero, about, services, portfolio, testimonials, pricing, faq, cta, contact-form. Primitives: `src/components/ui/button.tsx`, `section.tsx`, `icon.tsx`.

## Template

```tsx
// src/components/sections/team.tsx
import Image from 'next/image';
import { Section, type SectionHeading } from '@/components/ui/section';
import { revealDelay } from '@/lib/utils';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export interface TeamProps extends SectionHeading {
  title: string;
  members: TeamMember[];
}

export function Team({ members, ...heading }: TeamProps) {
  return (
    <Section id="team" {...heading}>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {members.map((m, i) => (
          <li key={m.id} data-reveal style={revealDelay(i * 75)}>
            <div className="h-full rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
              {m.photo && (
                <Image src={m.photo} alt="" width={160} height={160} className="mx-auto size-20 rounded-full object-cover" />
              )}
              <p className="mt-4 font-semibold">{m.name}</p>
              <p className="text-sm text-muted-foreground">{m.role}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
```

## Rules

- Server Component with a typed props interface. All content via props; no customer copy inside the component (UI defaults like button labels are fine as overridable props).
- Interactivity: put only the interactive part in a small `'use client'` component next to it (see `navbar.tsx`, `contact-form-fields.tsx`). No client libraries.
- Wrap in `Section` for spacing/container/heading; pass `muted` for alternating backgrounds.
- Tokens only (`bg-card`, `text-primary`, `border-border`); no hex colors. Responsive with `sm:`/`lg:` grids. Combine classes with `cn()`.
- Follow the design rules in `CLAUDE.md`: cards `rounded-2xl` + hover state, `data-reveal` on list items (wrapper, not the hovered card), icons via `src/components/ui/icon.tsx`.
- Buttons via `Button` (`href` renders a link). If you need a new style, add a variant there.
- If the data is customer-editable, add a schema + getter in `src/lib/content.ts` and a JSON file in `src/content/`; the page passes the items.
- Add the new section name to the list in this starter's `CLAUDE.md`.

Verify: `bun run build`, then the `design-review` skill for the page that uses it.
