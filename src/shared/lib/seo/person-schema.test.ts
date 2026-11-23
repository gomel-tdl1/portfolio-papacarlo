import { describe, expect, it } from 'vitest'

import { PROFILE } from '@/shared/config'

import { personData } from './person-schema'

describe('personSchema', () => {
  it('describes the site owner with public profiles only', () => {
    const schema = personData(PROFILE)
    expect(schema).toMatchObject({ '@type': 'Person', name: PROFILE.name })
    expect(schema.sameAs).toEqual([PROFILE.contacts.linkedin, PROFILE.contacts.github])
    expect(JSON.stringify(schema)).not.toMatch(/telephone|\+\d{6,}/)
  })
})
