import type { MetaDescriptor } from 'react-router'

import type { Profile } from '@/shared/config'

/** schema.org Person for search engines. Public contacts only: never a phone number. */
export function personData(profile: Profile) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.role,
    email: `mailto:${profile.contacts.email}`,
    address: { '@type': 'PostalAddress', addressLocality: profile.location },
    sameAs: [profile.contacts.linkedin, profile.contacts.github],
  }
}

export const personSchema = (profile: Profile): MetaDescriptor => ({
  'script:ld+json': personData(profile),
})
