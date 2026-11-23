import raw from '@content/profile.yaml'
import { z } from 'zod'

import { parseContent } from '@/shared/lib/content'

const text = z.string().trim().min(1)

const profileSchema = z.object({
  name: text,
  handle: text,
  initials: text,
  role: text,
  eyebrow: text,
  lead: z.object({ muted: text, strong: text }),
  location: text,
  availability: text,
  workFormat: text,
  languages: text,
  education: text,
  selfTaught: text,
  contacts: z.object({
    email: z.email(),
    telegram: text.regex(/^[\w]+$/, 'Telegram handle without @'),
    linkedin: z.url(),
    github: z.url(),
  }),
  facts: z.array(z.object({ value: text, caption: text })).length(4),
})

export type Profile = z.infer<typeof profileSchema>

/** The site owner: name, contacts and headline facts. Edited in content/profile.yaml. */
export const PROFILE: Profile = parseContent(profileSchema, raw, 'profile.yaml')

export const contactLinks = (contacts: Profile['contacts']) => ({
  email: `mailto:${contacts.email}`,
  telegram: `https://t.me/${contacts.telegram}`,
  linkedin: contacts.linkedin,
  github: contacts.github,
})
