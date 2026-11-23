import type { MetaDescriptor } from 'react-router'

import { PROFILE } from '@/shared/config'

interface PageMetaInput {
  /** Page name; omitted on the home page, which uses the owner's name and role. */
  title?: string
  description: string
}

/** Title, description and Open Graph tags for a route's `meta` export. */
export function pageMeta({ title, description }: PageMetaInput): MetaDescriptor[] {
  const fullTitle = title ? `${title} — ${PROFILE.name}` : `${PROFILE.name} — ${PROFILE.role}`
  return [
    { title: fullTitle },
    { name: 'description', content: description },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
  ]
}
