import { describe, expect, it } from 'vitest'

import { RESUME, skillsFor } from './resume'

describe('resume content', () => {
  it('never publishes a phone number', () => {
    expect(JSON.stringify(RESUME)).not.toMatch(/\+\d[\d\s-]{7,}/)
  })

  it('orders skills by focus without dropping any group', () => {
    for (const focus of RESUME.focuses) {
      const groups = skillsFor(focus).map((s) => s.group)
      expect(groups[0]).toBe(focus.skills[0])
      expect(new Set(groups)).toEqual(new Set(focus.skills))
    }
  })
})
