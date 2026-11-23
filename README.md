# Ilya Taldykin — portfolio

Personal site: who I am and why you might want to work with me.

**Stack:** React 19 · TypeScript (strict) · Vite · React Router (framework mode, static pre-rendering) · CSS Modules ·
Vitest + Testing Library · ESLint (typescript-eslint strict, a11y, hooks) · Steiger (FSD linter) · Prettier

## Scripts

| Command                 | What it does                                              |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Dev server                                                |
| `npm run build`         | Type-check and production build                           |
| `npm run check`         | Everything CI runs: types, ESLint, Steiger, format, tests |
| `npm run test:watch`    | Tests in watch mode                                       |
| `npm run test:coverage` | Coverage report                                           |

## Rendering

The site is fully static (`ssr: false` + `prerender` in `react-router.config.ts`): every route is
rendered to HTML at build time, so content is readable without JavaScript, by crawlers and by
link previews. JavaScript then hydrates the page and switches on motion and interactivity.
Every case study (`/work/<slug>`) is pre-rendered from `content/projects.yaml`.

**Hosting:** serve `build/client` as static files and configure `__spa-fallback.html` as the
fallback for unknown URLs (it renders the 404 page). `/cv.pdf` is produced by
`npm run build:pdf`, which needs Chromium for Playwright (`npx playwright install chromium`).

## Content

All copy lives in `content/*.yaml` and is validated with Zod when it loads, so a typo fails the
build and the tests with a message naming the file and field. To add a project, a capability or a
case study, edit YAML; no component changes are needed.

| File                 | Feeds                                                 |
| -------------------- | ----------------------------------------------------- |
| `profile.yaml`       | name, contacts, hero facts, meta tags                 |
| `capabilities.yaml`  | "What I do" slider                                    |
| `projects.yaml`      | highlights, case-study pages and their pre-rendering  |
| `cases/<slug>.yaml`  | full case study (every block optional)                |
| `principles.yaml`    | "How I make decisions"                                |
| `experience.yaml`    | experience timeline                                   |
| `side-projects.yaml` | "Built for fun" and the tools ticker                  |
| `needs.yaml`         | "What does your team need?" and the prefilled message |
| `cv.yaml`            | `/cv`, its focus variants and the PDF                 |

## Architecture — Feature-Sliced Design

```
src/
  app/        HTML shell (root.tsx), route config + thin route modules, root layout, global styles, tokens
  pages/      route screens: home (landing), cv, case-study, not-found
  widgets/    self-contained page blocks: every landing section, header, footer, binary rain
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

### Assemble (section reveal)

The landing is a stack of full-screen sections that snap one after another. Every block marked
`data-assemble` (header, each section, footer, case-study blocks) builds itself out of falling
0/1 the first time it scrolls into view, then a green scan line reveals the real DOM and the
overlay is removed (`shared/lib/motion/assemble`, ported from the hero frame in the design):

- `cells.ts`: lays the measured content out as glyph cells: solid where there is text or a
  `[data-solid]` shape, letter shapes traced on a fine grid for large text, sparse noise elsewhere
- `line.ts`, `appearance.ts`, `render.ts`: pure timing and drawing, unit-tested
- `use-page-assemble.ts`: starts each block when 30 % of it (or half the screen) is visible.
  Visibility is measured from the element box, because browsers apply an element's own
  `clip-path` to IntersectionObserver entries, so a hidden block would never "intersect".
- `session.ts`: an inline boot script hides the pre-rendered blocks before first paint, so there is
  no flash of content. Pages that already played are remembered in `sessionStorage`. Without JS,
  or with reduced motion, the page is simply shown.

### Binary rain

The site-wide background (`widgets/binary-rain`) follows the design's rain: each column's head
slides down and prints a 0/1 into most cells it passes, and printed glyphs fade with age. Glyphs
live in a fixed grid, one per cell, so a new glyph replaces the old one instead of piling up, and
every frame is drawn from scratch. Only the head moves at sub-pixel precision, which keeps the
fall smooth. On desktop, glyphs near the mouse turn green.
