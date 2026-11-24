import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { JOBS } from '@/entities/job'
import { findProject } from '@/entities/project'

import { ExperienceSection } from './ExperienceSection'

describe('experience content', () => {
  it('lists jobs newest first, with exactly one current role', () => {
    expect(JOBS.filter((job) => job.current)).toHaveLength(1)
    expect(JOBS[0]?.current).toBe(true)
  })

  it('mentions only projects that exist', () => {
    for (const slug of JOBS.flatMap((job) => job.projects)) {
      expect(findProject(slug), `unknown project "${slug}"`).toBeDefined()
    }
  })
})

describe('ExperienceSection', () => {
  it('renders every job with its projects', () => {
    render(
      <MemoryRouter>
        <ExperienceSection index={5} total={7} />
      </MemoryRouter>,
    )
    const jobs = within(screen.getByRole('region', { name: 'Experience.' })).getAllByRole(
      'heading',
      {
        level: 3,
      },
    )
    expect(jobs.map((h) => h.textContent)).toEqual(JOBS.map((job) => job.role))
    const projects = screen.getAllByRole('list', { name: 'Projects' })
    expect(within(projects[0]!).getByText('Arkada')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Midas/ })).toBeNull()
  })
})
