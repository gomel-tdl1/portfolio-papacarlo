import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { SiteHeader } from './SiteHeader'

describe('SiteHeader', () => {
  it('links every nav item to its section or page', () => {
    render(
      <MemoryRouter>
        <SiteHeader />
      </MemoryRouter>,
    )

    const nav = within(screen.getByRole('navigation', { name: 'Main' }))
    const hrefs = Object.fromEntries(
      nav.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]),
    )

    expect(hrefs).toEqual({
      work: '/#work',
      expertise: '/#expertise',
      experience: '/#experience',
      cv: '/cv',
      contact: '/#contact',
    })
  })

  it('shows availability', () => {
    render(
      <MemoryRouter>
        <SiteHeader />
      </MemoryRouter>,
    )
    expect(screen.getByText(/Open to work · Kraków/)).toBeInTheDocument()
  })

  it('marks only the current route as the current page', () => {
    render(
      <MemoryRouter initialEntries={['/cv']}>
        <SiteHeader />
      </MemoryRouter>,
    )
    const current = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.textContent)).toEqual(['cv'])
  })
})
