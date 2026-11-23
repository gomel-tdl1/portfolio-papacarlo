import { z } from 'zod'

const text = z.string().trim().min(1)

export const resumeSchema = z
  .object({
    updated: text,
    focuses: z
      .array(
        z.object({
          id: text.regex(/^[a-z-]+$/),
          label: text,
          headline: text,
          summary: text,
          /** Skill groups in the order this focus shows them. */
          skills: z.array(text),
        }),
      )
      .min(1),
    experience: z
      .array(
        z.object({
          role: text,
          period: text,
          company: text,
          about: text,
          points: z.array(text).min(1),
        }),
      )
      .min(1),
    projects: z.array(z.object({ name: text, text })),
    skills: z.array(z.object({ group: text, items: text })).min(1),
    education: text,
    languages: text,
  })
  .superRefine((resume, ctx) => {
    const groups = new Set(resume.skills.map((s) => s.group))
    for (const focus of resume.focuses) {
      for (const group of focus.skills) {
        if (!groups.has(group)) {
          ctx.addIssue({
            code: 'custom',
            message: `Unknown skill group "${group}" in focus "${focus.id}"`,
          })
        }
      }
    }
  })

export type Resume = z.infer<typeof resumeSchema>
export type ResumeFocus = Resume['focuses'][number]
