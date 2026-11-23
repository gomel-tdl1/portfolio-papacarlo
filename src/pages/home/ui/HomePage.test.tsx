import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'

import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('renders the hero and six numbered sections in design order', () => {
    const { container } = render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Ilya Taldykin' })).toBeInTheDocument()

    const ids = Array.from(container.querySelectorAll('section'), (s) => s.id)
    expect(ids).toEqual([
      'top',
      'expertise',
      'work',
      'how-i-work',
      'experience',
      'side-projects',
      'contact',
    ])

    const counters = screen.getAllByLabelText(/^Section \d of 7$/).map((el) => el.textContent)
    expect(counters).toEqual(['02 / 07', '03 / 07', '04 / 07', '05 / 07', '06 / 07', '07 / 07'])
  })
})
