# Ilya Taldykin — portfolio

Personal site: who I am and why you might want to work with me.

**Stack:** React 19 · TypeScript (strict) · Vite · React Router (framework mode, static pre-rendering) · CSS Modules ·
Vitest + Testing Library · ESLint (typescript-eslint strict, a11y, hooks) · Steiger (FSD linter) · Prettier

## Scripts

| Command                 | What it does                                              |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Dev server                                                |
| `npm run build`         | Type-check and pre-render `/` and `/cv` to `build/client` |
| `npm run build:pdf`     | After build: print `/cv` to one PDF per CV focus          |
| `npm run preview`       | Serve the production build locally                        |
| `npm run check`         | Everything CI runs: types, ESLint, Steiger, format, tests |
| `npm run test:watch`    | Tests in watch mode                                       |
| `npm run test:coverage` | Coverage report                                           |

## Rendering

The site is fully static (`ssr: false` + `prerender` in `react-router.config.ts`): every route is
rendered to HTML at build time, so content is readable without JavaScript, by crawlers and by
link previews. JavaScript then hydrates the page and switches on motion and interactivity.
**Hosting:** serve `build/client` as static files and configure `__spa-fallback.html` as the
fallback for unknown URLs (it renders the 404 page). The CV PDFs (`cv.pdf`, `cv-frontend.pdf`, …) are produced by
`npm run build:pdf`, which needs Chromium for Playwright (`npx playwright install chromium`).

## Content

All copy lives in `content/*.yaml` and is validated with Zod when it loads, so a typo fails the
build and the tests with a message naming the file and field. To add a project or a capability, edit
YAML; no component changes are needed.

| File                 | Feeds                                                 |
| -------------------- | ----------------------------------------------------- |
| `profile.yaml`       | name, contacts, hero facts, meta tags                 |
| `capabilities.yaml`  | "What I do" slider                                    |
| `projects.yaml`      | highlights (what I did, facts, stack)                 |
| `principles.yaml`    | "How I make decisions"                                |
| `experience.yaml`    | experience timeline                                   |
| `side-projects.yaml` | "Built for fun" and the tools ticker                  |
| `needs.yaml`         | "What does your team need?" and the prefilled message |
| `cv.yaml`            | `/cv`, its focus variants and the PDF                 |

## Architecture — Feature-Sliced Design

```
src/
  app/        HTML shell (root.tsx), route config + thin route modules, root layout, global styles, tokens
  pages/      route screens: home (landing), cv, not-found
  widgets/    self-contained page blocks: every landing section, header, footer, section nav, binary rain
  features/   user interactions (added as sections become interactive)
  entities/   domain data: projects, experience, … (added with real content)
  shared/     ui kit (Section, Container), lib (binary, color, media queries), config
```

Layers only import downwards (`app → pages → widgets → features → entities → shared`),
and slices are used only through their `index.ts`. Steiger enforces both in `npm run lint`.

### Landing composition

The landing is a list of section widgets in
[`pages/home/config/landing-sections.ts`](src/pages/home/config/landing-sections.ts).
That order drives every section index (`0010 — …`) and counter (`02 / 07`), so adding or
reordering a section is a one-line change.

| #   | Widget                  | Design frame              |
| --- | ----------------------- | ------------------------- |
| 01  | `hero-section`          | L1 · Hero                 |
| 02  | `expertise-section`     | L2 · What I do (slider)   |
| 03  | `highlights-section`    | L3 · Highlights           |
| 04  | `principles-section`    | L4 · How I make decisions |
| 05  | `experience-section`    | L5 · Experience           |
| 06  | `side-projects-section` | L6 · Built for fun        |
| 07  | `contact-section`       | L7 · Why me & Contact     |

### Screens and transitions

The site moves screen by screen. Every move dissolves the current screen into falling 0/1 and
assembles the next one out of them, whether it is a flip between landing sections or moving
between the landing and the CV.

- **Landing as slides** (`features/page-slides`): each section is a full-screen slide (the site
  header lives on the first, the footer on the last). Wheel, keys, swipes, section links and the
  section nav flip slides; the URL hash follows (`/#work`).
- **Section nav** (`widgets/section-nav`): one tick per section in the middle of each index row.
  Clicking it drops a progress track from the top of the screen with every section on it. It
  is a native popover, so it closes on Esc or an outside click and works without JS. A slide taller than the screen scrolls
  inside first and flips at its edge. Without JS the sections simply stack and scroll.
- **Route changes** (`app/layout/use-page-transitions.ts`): React Router's `useBlocker` holds the
  navigation until the current screen has dissolved; the new page then assembles. The first load
  uses the full design timing, later transitions a faster profile.
- **The effect** (`shared/lib/motion/assemble`): `cells.ts` lays measured content out as glyph
  cells (solid text, letter shapes traced for large type, sparse noise); `render.ts`, `line.ts`,
  `appearance.ts` and `dissolve.ts` hold the pure timing and drawing; `motion-lock.ts` makes sure
  only one transition runs at a time.
- An inline boot script hides the pre-rendered screen before first paint, so there is no flash
  of content. With reduced motion, everything switches instantly.

### Binary rain

The site-wide background (`widgets/binary-rain`) follows the design's rain: each column's head
slides down and prints a 0/1 into most cells it passes, and printed glyphs fade with age. Glyphs
live in a fixed grid, one per cell, so a new glyph replaces the old one instead of piling up, and
every frame is drawn from scratch. Only the head moves at sub-pixel precision, which keeps the
fall smooth. On desktop, glyphs near the mouse turn green.
