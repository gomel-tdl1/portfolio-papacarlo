import { describe, expect, it } from 'vitest'

import { PROJECTS } from './projects'

// Every file under public/projects, known to Vite at build time (keys only, nothing loaded).
const publicFiles = new Set(
  Object.keys(import.meta.glob('/public/projects/**/*')).map((path) =>
    path.replace(/^\/public/, ''),
  ),
)

describe('projects content', () => {
  it('points every screenshot at a file that exists in public/', () => {
    const shots = PROJECTS.flatMap((p) => p.screenshots)
    expect(shots.length).toBeGreaterThan(0)
    for (const shot of shots) expect(publicFiles, shot.src).toContain(shot.src)
  })

  it('never repeats the big word among the facts', () => {
    for (const project of PROJECTS) {
      const facts = project.facts.map((f) => f.value.toLowerCase())
      expect(facts, project.name).not.toContain(project.bigWord.toLowerCase())
    }
  })
})
