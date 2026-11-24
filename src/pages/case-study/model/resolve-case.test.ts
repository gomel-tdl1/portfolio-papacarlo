import { describe, expect, it } from 'vitest'

import { findCaseStudy } from '@/entities/case-study'
import { PROJECTS } from '@/entities/project'

import { neighbours, resolveCase } from './resolve-case'

describe('resolveCase', () => {
  it('uses the written case study when there is one', () => {
    const arkada = PROJECTS.find((p) => p.slug === 'arkada')!
    expect(resolveCase(arkada, findCaseStudy('arkada')).architecture).toBeDefined()
  })

  it('builds a short case from highlights data otherwise', () => {
    const midas = PROJECTS.find((p) => p.slug === 'midas')!
    const study = resolveCase(midas, undefined)
    expect(study.title).toBe('Midas')
    expect(study.intro).toEqual({ muted: midas.what, strong: midas.result })
    expect(study.ownership?.owned).toEqual(midas.did)
    expect(study.numbers?.items[0]?.value).toBe(midas.facts[0]?.value)
    expect(study.stack?.[0]?.items).toEqual(midas.stack)
    expect(study.architecture).toBeUndefined()
  })
})

describe('neighbours', () => {
  it('wraps around at both ends', () => {
    expect(neighbours(['a', 'b', 'c'], 0)).toEqual({ previous: 'c', next: 'b' })
    expect(neighbours(['a', 'b', 'c'], 2)).toEqual({ previous: 'b', next: 'a' })
  })
})
