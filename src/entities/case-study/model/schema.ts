import { z } from 'zod'

const text = z.string().trim().min(1)

/**
 * A case study. Only the slug, title and intro are required; every block is optional.
 * Deliberately no architecture/system-design block: client work may be under NDA.
 */
// strictObject: an unknown block (e.g. an `architecture:` section) fails the build.
export const caseStudySchema = z.strictObject({
  slug: text,
  title: text,
  period: text,
  intro: z.object({ muted: text, strong: text }),
  meta: z.array(z.object({ label: text, value: text })).default([]),
  numbers: z
    .object({ note: text, items: z.array(z.object({ value: text, caption: text })).min(1) })
    .optional(),
  tldr: z.object({ problem: text, built: text, result: text }).optional(),
  ownership: z.object({ owned: z.array(text).min(1), team: z.array(text) }).optional(),
  decisions: z.array(z.object({ title: text, text })).optional(),
  inside: z
    .object({
      title: text,
      items: z
        .array(z.object({ name: text, text, status: text.optional(), link: text.optional() }))
        .min(1),
    })
    .optional(),
  differently: z.array(z.object({ title: text, text })).optional(),
  stack: z.array(z.object({ group: text, items: z.array(text).min(1) })).optional(),
})

export type CaseStudy = z.infer<typeof caseStudySchema>
