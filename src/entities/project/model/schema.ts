import { z } from 'zod'

const text = z.string().trim().min(1)

export const screenshotSchema = z.object({
  /** Path under public/, e.g. /projects/arkada/home.webp */
  src: text.regex(/^\/projects\/[\w-]+\/[\w-]+\.(webp|png|jpg)$/, 'a file under /projects/<slug>/'),
  /** What the screenshot shows, for screen readers and when it fails to load. */
  alt: text,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
})

export const projectSchema = z.object({
  slug: text.regex(/^[a-z\d-]+$/, 'lowercase letters, digits and dashes'),
  name: text,
  years: text,
  kind: text,
  /** One big word for the highlights stage. */
  bigWord: text,
  what: text,
  /** What I personally did, 1–4 plain-language points. */
  did: z.array(text).min(1).max(4),
  result: text,
  /** Headline facts for the stage: a short value and what it means. */
  facts: z
    .array(z.object({ value: text, label: text }))
    .max(3)
    .default([]),
  stack: z.array(text).default([]),
  /** The live product, if it is public. */
  url: z.url().optional(),
  screenshots: z.array(screenshotSchema).max(4).default([]),
})

export const projectsSchema = z
  .object({
    intro: z.object({ muted: text, strong: text }),
    projects: z.array(projectSchema).min(1),
    alsoBuilt: z.array(text),
  })
  .refine(
    ({ projects }) => new Set(projects.map((p) => p.slug)).size === projects.length,
    'Project slugs must be unique',
  )

export type Project = z.infer<typeof projectSchema>
export type Screenshot = z.infer<typeof screenshotSchema>
