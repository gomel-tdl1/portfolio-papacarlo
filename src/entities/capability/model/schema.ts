import { z } from 'zod'

export const CAPABILITY_ICONS = [
  'product',
  'systems',
  'data',
  'ai',
  'payments',
  'integrations',
  'blockchain',
  'security',
  'team',
] as const

const text = z.string().trim().min(1)

export const capabilitySchema = z.object({
  icon: z.enum(CAPABILITY_ICONS),
  title: text,
  text,
  whatYouGet: text,
})

export const capabilitiesSchema = z.array(capabilitySchema).min(1)

export type Capability = z.infer<typeof capabilitySchema>
export type CapabilityIconName = Capability['icon']
