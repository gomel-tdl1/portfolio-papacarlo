import { z } from 'zod'

const text = z.string().trim().min(1)

export const teamNeedSchema = z.object({
  label: text,
  answer: text,
  proof: text,
  /** Phrase dropped into the prefilled message: "we're looking for <ask>". */
  ask: text,
})

export const teamNeedsSchema = z.array(teamNeedSchema).min(1)

export type TeamNeed = z.infer<typeof teamNeedSchema>
