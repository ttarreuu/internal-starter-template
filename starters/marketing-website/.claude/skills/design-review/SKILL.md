---
name: design-review
description: Visually review and fix the marketing website on phone, tablet and desktop. Takes screenshots at 375, 768 and 1280px, checks layout, responsiveness, hierarchy, spacing, contrast and tap targets against the design rules, then fixes the problems. Use after building or changing a page or section, when asked to make the site look better, more attractive, polished or responsive, or before launch.
---

# Design review

Judge the site from screenshots, not from the code. Code that builds can still look broken on a phone.

## 1. Scope

Default: every page changed in this task (check `git status`). "Review the whole site": every `page.tsx` under `src/app/` (dynamic routes: one example slug each).

## 2. Run the site

```bash
bun run build && PORT=4400 bun run start
```

Use a free port. 3000 may already be taken by `bun run dev`. Don't stop processes you didn't start.

## 3. Screenshot at 375, 768 and 1280px

Prefer a browser tool if you have one (resize, then screenshot the full page). Otherwise use Playwright from a temporary folder **outside the project**. Never add it to this project's `package.json`.

```bash
mkdir -p <scratch>/shots && cd <scratch>/shots
echo '{"private":true}' > package.json && bun add playwright@1 && bunx playwright install chromium
```

`shot.mjs` (reduced motion, so `data-reveal` content is visible in full-page shots):

```js
import { chromium } from 'playwright';
const [base, ...paths] = process.argv.slice(2);
const browser = await chromium.launch();
for (const path of paths) {
  for (const width of [375, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(base + path, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const name = (path.replace(/\W+/g, '-') || 'home') + `-${width}.png`;
    await page.screenshot({ path: name, fullPage: true });
    console.log(name, overflow > 0 ? `HORIZONTAL OVERFLOW ${overflow}px` : 'ok');
    await page.close();
  }
}
await browser.close();
```

`node shot.mjs http://localhost:4400 / /contact /portfolio`, then **look at every image**. Full pages get scaled down, so for detail crop or screenshot a single viewport (`fullPage: false`) after scrolling to the section.

Also check the menu: at 375px click the menu button and screenshot it open.

## 4. Checklist

**Responsive**
- [ ] No horizontal overflow (script reports it) and nothing cut off at 375px.
- [ ] Text readable: body ≥ 16px on mobile, line length ≤ ~75 characters on desktop.
- [ ] Buttons/links ≥ 44px tall on mobile; primary CTAs full width or comfortably wide.
- [ ] Grids step down sensibly (4 → 2 → 1 columns); no orphan card alone on a row if avoidable.
- [ ] Images keep their aspect ratio and don't crop the subject (faces, products).
- [ ] Floating WhatsApp button doesn't cover form fields, buttons or the footer text.
- [ ] Mobile menu opens, closes, and every link works.

**Visual quality**
- [ ] One clear focal point per screen; one primary CTA style (others secondary/ghost).
- [ ] Heading hierarchy visible at a glance (h1 > h2 > h3 in size and weight).
- [ ] Consistent spacing rhythm: sections use `Section`, cards use the same padding/radius.
- [ ] Alternating backgrounds (`muted`) separate sections; no two identical-looking sections in a row.
- [ ] Colors only from tokens; brand color used for emphasis, not everywhere.
- [ ] Text contrast OK (muted text on muted background is the usual failure).
- [ ] Real or sensible placeholder images; no broken images, no empty sections.
- [ ] Hover/focus states visible on links, buttons and cards (Tab through once).

**Content**
- [ ] No leftover sample content (Nusantara Studio, example.co.id, sample testimonials/prices) unless the customer approved it.
- [ ] No invented facts: anything missing is marked TODO(customer).

## 5. Fix, then re-check

Fix in the lowest place that solves it: tokens in `src/app/globals.css` (font: `src/app/layout.tsx`) → shared primitives (`src/components/ui/`) → the section → the page. Follow the design rules in `CLAUDE.md`. Re-run the screenshots for the pages you changed and look again. Finish with `bun run build`.

## 6. Report

Short list per page: what was wrong → what you changed. Then remaining issues that need the customer (missing images, logo, copy). Delete the temporary shots folder when done.
