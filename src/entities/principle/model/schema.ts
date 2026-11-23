import { z } from 'zod'

const text = z.string().trim().min(1)

export const principleSchema = z.object({ title: text, text, example: text })
export const principlesSchema = z.array(principleSchema).min(1)

export type Principle = z.infer<typeof principleSchema>
