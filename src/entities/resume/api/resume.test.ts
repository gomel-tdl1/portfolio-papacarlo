import { describe, expect, it } from 'vitest'

import { pointsFor, RESUME, skillsFor } from './resume'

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

  it('lifts the points tagged for a focus to the top of each job, keeping the rest in order', () => {
    const frontend = RESUME.focuses.find((f) => f.id === 'frontend')!
    const arkada = RESUME.experience[0]!
    const sorted = pointsFor(arkada, frontend)
    expect(sorted[0]).toMatch(/^Delivered contracts and full stack/)
    const untagged = arkada.points.filter((p) => !p.for.includes('frontend')).map((p) => p.text)
    expect(sorted.slice(1)).toEqual(untagged)
  })

  it('keeps the original order where nothing is tagged for a focus', () => {
    const fullStack = RESUME.focuses.find((f) => f.id === 'full-stack')!
    for (const job of RESUME.experience) {
      expect(pointsFor(job, fullStack)).toEqual(job.points.map((p) => p.text))
    }
  })
})
