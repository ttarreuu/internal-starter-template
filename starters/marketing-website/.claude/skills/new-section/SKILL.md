---
name: new-section
description: Create a reusable Astro section component (e.g. team, logo cloud, stats, gallery, process steps, video, map) for the marketing website using design tokens and the Section wrapper. Use when a page needs a content block that the existing sections don't cover.
---

# New section component

Existing sections (check first): `src/components/sections/` → Navbar, Footer, Hero, About, Services, Portfolio, Testimonials, Pricing, Faq, Cta, ContactForm. Primitives: `src/components/ui/Button.astro`, `Section.astro`, `Icon.astro`.

## Template

```astro
---
// src/components/sections/Team.astro
import Section from '@/components/ui/Section.astro';

export interface TeamMember {
  name: string;
  role: string;
  photo?: string;
}

export interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  members: TeamMember[];
}

const { members, ...heading } = Astro.props;
---

<Section id="team" {...heading}>
  <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
    {members.map((m) => (
      <li class="rounded-xl border border-border bg-card p-6 text-center">
        <p class="font-semibold">{m.name}</p>
        <p class="text-sm text-muted-foreground">{m.role}</p>
      </li>
    ))}
  </ul>
</Section>
```

## Rules

- All content via typed `Props`. No customer copy inside the component (UI defaults like button labels are fine as overridable props).
- Wrap in `Section` for spacing/container/heading; pass `muted` for alternating backgrounds.
- Tokens only (`bg-card`, `text-primary`, `border-border`); no hex colors. Responsive with `sm:`/`lg:` grids.
- Follow the design rules in `CLAUDE.md`: cards `rounded-2xl` + hover state, `data-reveal` on list items (wrapper, not the hovered card), icons via `Icon.astro`.
- Buttons via `Button.astro`. If you need a new style, add a variant there; don't pass conflicting classes.
- Interactivity: a small `<script>` in the component (see `Navbar.astro`). No React/Vue.
- If the data is customer-editable, add a content collection (`src/content.config.ts`) and a getter in `src/lib/content.ts`; the page passes `entries.map(e => e.data)`.
- Add the new section name to the list in this starter's `CLAUDE.md`.

Verify: `bun run build`, then the `design-review` skill for the page that uses it.
