import { fireEvent, render, screen, within } from '@testing-library/react'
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

const renderSection = () =>
  render(
    <MemoryRouter>
      <ExperienceSection index={5} total={7} />
    </MemoryRouter>,
  )

const visiblePanel = () => {
  const panels = document.querySelectorAll('article')
  const shown = Array.from(panels).filter((panel) => !panel.hasAttribute('aria-hidden'))
  expect(shown).toHaveLength(1)
  return shown[0]!
}

describe('ExperienceSection', () => {
  it('lists every job and shows the newest one first', () => {
    renderSection()
    const rows = within(screen.getByRole('list', { name: 'Jobs' })).getAllByRole('button')
    expect(rows.map((row) => row.textContent)).toEqual(
      JOBS.map((job) => `${job.years}${job.company}${job.role}`),
    )
    expect(rows[0]).toHaveAttribute('aria-pressed', 'true')
    const panel = visiblePanel()
    expect(within(panel).getByRole('heading', { level: 3 })).toHaveTextContent(JOBS[0]!.role)
    expect(within(panel).getByRole('list', { name: 'Projects' })).toHaveTextContent('Arkada')
  })

  it('shows the job a visitor points at', () => {
    renderSection()
    const last = JOBS.length - 1
    fireEvent.mouseEnter(screen.getByRole('button', { name: new RegExp(JOBS[last]!.company) }))
    const panel = visiblePanel()
    expect(within(panel).getByRole('heading', { level: 3 })).toHaveTextContent(JOBS[last]!.role)
    expect(within(panel).getByRole('list', { name: 'Stack' })).toBeInTheDocument()
  })

  it('opens the rest of a long job on phones and folds it again on switching jobs', () => {
    renderSection()
    const more = within(visiblePanel()).getByRole('button', { name: /more/ })
    fireEvent.click(more)
    expect(visiblePanel()).toHaveAttribute('data-expanded')
    expect(more).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(screen.getByRole('button', { name: new RegExp(JOBS[1]!.company) }))
    expect(visiblePanel()).not.toHaveAttribute('data-expanded')
  })
})
