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
Unknown URLs are served by `__spa-fallback.html`.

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

### Binary rain

The site-wide background (`widgets/binary-rain`) is split so the interesting parts are testable:

- `model/rain-field.ts`: pure simulation (drops, trails, glyph flicker), deterministic with an injected RNG
- `model/glyph-style.ts`: pure colour logic: grey at rest, rare green sparks, green near the mouse,
  with alpha capped so text above stays readable
- `lib/render-rain.ts`: draws one frame to a 2D context
- `model/use-binary-rain.ts`: wires it to the DOM (resize, mouse, animation loop)

The mouse glow is enabled only for `(hover: hover) and (pointer: fine)`. With
`prefers-reduced-motion` a single still frame is drawn.
