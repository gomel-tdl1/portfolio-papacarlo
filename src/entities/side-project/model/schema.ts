import { z } from 'zod'

const text = z.string().trim().min(1)

export const sideProjectSchema = z.object({
  /** Vertical title shown on the collapsed panel. */
  short: text,
  label: text,
  title: text,
  text,
  status: z.object({ kind: z.enum(['live', 'github']), text }),
  /** Mini-terminal lines; the last one is the "result" line. */
  terminal: z.array(text).min(1),
})

export const sideProjectsSchema = z.object({
  projects: z.array(sideProjectSchema).min(1),
  tools: z.array(text).min(1),
})

export type SideProject = z.infer<typeof sideProjectSchema>
