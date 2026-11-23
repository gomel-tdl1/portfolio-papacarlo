# Build brief: Ilya Taldykin portfolio (desktop first)

You are implementing a personal portfolio site from a finished design on the Doop canvas.
Read this whole brief before you write any code.

## 0. Sources of truth

- **Design:** Doop canvas `BNQJI8_fnw` (https://doop.design/c/BNQJI8_fnw), reached through the Doop MCP.
  - Call `get_guide("doop-instructions")` once.
  - Call `get_canvas`, then `get_frame` for every frame below. Each frame's HTML contains its exact markup, CSS and animation JS.
  - Use `get_frame_screenshot` to see the target.
  - Treat frame HTML as the **reference implementation**: port it, don't reinvent it.
- **Content:** Obsidian vault `/Users/revert/Documents/Obsidian/Master-Profile-Vault`.
  - Use the files `01_Profile/Master Profile.md`, `02_Companies/*`, `03_Projects/*` and `06_Outputs/CV 2026-11-16/cv_content.py`.
  - If the vault and the design disagree on facts, the vault wins. Copy tone always comes from the design.
- **Design tokens:** run `get_tokens` (format css), or GET `https://doop.design/api/canvases/BNQJI8_fnw/tokens?format=css`. Use them as CSS variables and never hardcode hex values.

### Frames

| Route / section             | Frame id     | Notes                                                         |
| --------------------------- | ------------ | ------------------------------------------------------------- |
| `/` L1 Hero                 | `912C34HZrN` | binary rain bg + `assemble()` loop, facts strip               |
| `/` L2 What I do            | `jwk8rRbTlW` | horizontal slider, data-driven, extendable                    |
| `/` L3 Highlights           | `RzGkpOaeVo` | list + auto-cycling stage (6 s), marquee                      |
| `/` L4 How I make decisions | `996a1jL3Z7` | 6 cards, hover reveals “For example”                          |
| `/` L5 Experience           | `fDg_CUt1Dl` | timeline rows, hover surface                                  |
| `/` L6 Built for fun        | `C8vUTSou9-` | hover accordion + looping mini-terminal, tools marquee        |
| `/` L7 Why me & Contact     | `g6ZWKPTJZ6` | need-chips → answer + typed prefilled message                 |
| `/work/[slug]`              | `8wfhwXz75G` | case-study template (Arkada). Technical depth is allowed here |
| `/cv`                       | `O87IaRTwPH` | ATS plain-text resume, focus switcher, PDF export             |
| Motion spec                 | `QrmTUJ4Jts` | 8 motion primitives with demos: read it first                 |

## 1. Stack

- Next.js (App Router) and TypeScript.
- MDX for project pages.
- Zod-validated content in `content/`: `profile.yaml`, `experience.yaml`, `capabilities.yaml`, `highlights.yaml`, `principles.yaml`, `side-projects.yaml`, `projects/*.mdx`.
- Fonts: IBM Plex Sans, IBM Plex Mono and Archivo (variable width/weight) through `next/font`.
- No UI kit. Plain CSS Modules or vanilla CSS on the tokens.
- `/cv.pdf` is generated with Playwright print of `/cv`.
- JSON-LD `Person` and OG images.
- Check current Next.js APIs through Context7 before using them.

## 2. Design system (Minimal Strike)

- **Ground and color:**
  - Black ground `--color-ground`, hairlines `--color-line`, ink white, steel/muted greys.
  - **Green `--color-accent` is a rare signal.** At most one accent element is active per viewport: the active index, a progress bar, a head glyph, a hover rule.
- **Type:**
  - Plex Sans 600 for headings (64px section h2, 140px hero h1, tight negative tracking).
  - Plex Sans 300 for lead copy.
  - Plex Mono for uppercase labels (12px, .1em tracking).
  - Archivo condensed bold uppercase for facts and big words (`font-stretch:78%`, 70% for the 150px stage word).
- **Layout:** 1440 canvas, 64px gutters. Every section opens with a hairline, a `0010 — Label` binary index on the left and `02 / 07` on the right.
- **Signature details:** keep all of these.
  - Binary indexes (0001, 0010…).
  - Footer initials `01001001 01010100`.
  - No images. Line icons are inline SVG drawn with stroke-dash.
- **Copy rule:** the landing is plain language for recruiters and managers.
  - No jargon, no architecture and no niche numbers on `/`.
  - Technical detail belongs only on `/work/*` and `/cv`.
  - Never mention money saved. Never call 640k users "active".

## 3. Motion: build these as reusable primitives first

Put each primitive in its own module under `lib/motion/`, with a React hook or component wrapper. Every primitive must:

- respect `prefers-reduced-motion` (show the final state instantly);
- start via IntersectionObserver;
- animate only `transform`, `opacity`, `clip-path` or canvas;
- **never remove content from the DOM**, because text has to stay selectable and indexable.

1. **Assemble:** the signature effect. Port `assemble(root)` from frame `912C34HZrN` exactly.
   - **Collect targets.**
     - Walk the text nodes inside `[data-content]`, and the boxes of `[data-solid]` elements.
     - Text ≥48px is rasterized to an offscreen mask, sampled on a fine 5×7 grid to get letter shapes.
     - Everything else uses a coarse 9×14 cell grid.
   - **Rain in.** Columns of `0/1` fall in with random delay (0–600 ms) and speed.
     - A glyph flashes accent green for 80 ms when it lands.
     - It then settles to ink (inside targets) or fades out as steel noise (outside).
   - **Reveal.** At 1.5 s a 1px green scanline sweeps down for 1.1 s. The real DOM is revealed with `clip-path: inset(0 0 X% 0)` while the glyphs above the line fade.
   - **Clean up.** Clear the canvas and set clip-path to none.
   - **Triggers.** Every `section[data-assemble]` runs it once, the first time it is 30% visible. The hero also loops every ~6 s after the first run.
   - **Performance.** Use a DPR-aware canvas. Pause when off-screen.
2. **BinaryRain:** the hero background canvas.
   - 14px columns, 12px mono glyphs at 15% steel, 1% chance of a green glyph.
   - Trail fade: `rgba(0,0,0,.12)`.
   - Frame interval: 60 ms.
3. **DecodeText:** labels and indexes scramble through 0/1 characters before settling, about 600 ms.
4. **HairlineDraw:** SVG strokes use `stroke-dasharray`/`dashoffset` to draw themselves (icons 1.6 s, schematics 2.2 s, ease-out). They turn accent on parent hover.
5. **Counter:** the Archivo numbers count up when they enter view.
6. **RowShift:** list rows slide `padding-left` by 12–16px on hover or active, and their color moves from muted to ink. This applies to the experience rows, the highlight list and the contact links.
7. **AccentRule:** a 1px accent line grows from 0 to 100% width along the top border on hover (`.p::before`, 0.6 s).
8. **PageDissolve:** route transitions use the View Transitions API. The old page dissolves into rain and the new one assembles.

## 4. Section interactions (data-driven, so they can be extended)

- **L2 slider:** cards come from `capabilities.yaml` (icon, title, text, whatYouGet).
  - Each step moves the track by card width plus gap (416px) with `transform` (0.7 s, `cubic-bezier(.2,.7,.1,1)`).
  - Arrow buttons, drag/swipe and keyboard all work.
  - Progress dots: the visible ones are accent.
  - Never hardcode the card count.
- **L3 Highlights:** `highlights.yaml` holds name, years, kind, bigWord, what, myPart, result and slug.
  - Hovering or focusing a row shows that project. The stage cross-fades (opacity plus 14px y-offset, 0.45 s).
  - A green progress bar fills over 6 s, then advances to the next project.
  - Autoplay pauses on hover.
  - Clicking goes to `/work/[slug]`.
  - The "also built" marquee loops (40 s), duplicating its content once for a seamless loop.
- **L4:** each card's "For example" sits at 35% opacity and goes to 100% on hover or focus, with the left border turning accent.
- **L6 accordion:** the active panel has `flex:3.2` (0.7 s) and the others show a vertical Archivo title.
  - The body fades in after a 0.25 s delay.
  - The mini-terminal lines loop in with a stagger.
  - The tools marquee loops (50 s).
  - On mobile it becomes a stacked tap-to-expand list.
- **L7:**
  - Need chips come from data. Selecting one cross-fades the answer.
  - The message box types the prefilled text (2 chars per 18 ms) with the selected need highlighted in accent and a blinking caret.
  - "Send by email" opens a `mailto:` with that text. "Telegram" opens `t.me/o0xtdl`.

## 5. Accessibility and quality

- Everything works without JS:
  - the slider becomes a horizontal scroll;
  - the stage shows the first project;
  - the hover reveals are visible.
- Visible focus states. All interactive elements are real `<button>` or `<a>`.
- Lighthouse ≥95 everywhere. Canvases are `aria-hidden`. No layout shift from the animations.
- Contacts are ilya.taldykin@hotmail.com, Telegram @o0xtdl, linkedin.com/in/ilya-taldykin-web3 and github.com/gomel-tdl1. **Never publish the phone number or salary.**
- Do NOT use the "REVERT" name or logo anywhere.

## 6. Order of work

1. Tokens, fonts and the layout shell.
2. Motion primitives, with a `/motion` dev page that mirrors frame `QrmTUJ4Jts`.
3. Landing sections L1–L7.
4. The `/work/[slug]` template.
5. `/cv` and the PDF.
6. Responsive pass.

After each section, compare your build side by side with `get_frame_screenshot` and fix any differences before moving on.
