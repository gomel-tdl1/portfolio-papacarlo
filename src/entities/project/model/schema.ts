import { z } from 'zod'

const text = z.string().trim().min(1)

export const projectSchema = z.object({
  slug: text.regex(/^[a-z\d-]+$/, 'lowercase letters, digits and dashes'),
  name: text,
  years: text,
  kind: text,
  /** One big word for the highlights stage. */
  bigWord: text,
  what: text,
  myPart: text,
  result: text,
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
