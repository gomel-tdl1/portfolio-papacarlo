import { describe, expect, it } from 'vitest'

import { caseStudySchema } from './schema'

const minimal = {
  slug: 'demo',
  title: 'Demo',
  period: '2025',
  intro: { muted: 'What it is.', strong: 'What I did.' },
}

describe('caseStudySchema', () => {
  it('accepts a case with only the required fields', () => {
    expect(caseStudySchema.safeParse(minimal).success).toBe(true)
  })

  it('rejects blocks it does not know, such as architecture diagrams', () => {
    const result = caseStudySchema.safeParse({ ...minimal, architecture: { nodes: [] } })
    expect(result.success).toBe(false)
  })
})
