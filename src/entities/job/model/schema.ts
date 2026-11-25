import { z } from 'zod'

const text = z.string().trim().min(1)

export const jobSchema = z.object({
  years: text,
  period: text,
  current: z.boolean().default(false),
  role: text,
  company: text,
  about: text,
  /** Slugs of related highlights. */
  projects: z.array(text).default([]),
  points: z.array(text).min(1).max(6),
  /** Main tools of that job. */
  stack: z.array(text).default([]),
})

export const jobsSchema = z.array(jobSchema).min(1)

export type Job = z.infer<typeof jobSchema>
