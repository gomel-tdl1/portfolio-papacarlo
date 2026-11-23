import { describe, expect, it } from 'vitest'

import { pageMeta } from './page-meta'

describe('pageMeta', () => {
  it('uses name and role on the home page', () => {
    expect(pageMeta({ description: 'Hi' })).toContainEqual({
      title: 'Ilya Taldykin — Senior Full-Stack Engineer',
    })
  })

  it('prefixes inner pages with their title and mirrors it into Open Graph', () => {
    const meta = pageMeta({ title: 'CV', description: 'Resume' })
    expect(meta).toContainEqual({ title: 'CV — Ilya Taldykin' })
    expect(meta).toContainEqual({ property: 'og:title', content: 'CV — Ilya Taldykin' })
    expect(meta).toContainEqual({ name: 'description', content: 'Resume' })
    expect(meta).toContainEqual({ property: 'og:description', content: 'Resume' })
  })
})
