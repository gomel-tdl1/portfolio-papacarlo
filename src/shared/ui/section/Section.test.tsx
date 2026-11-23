import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Section } from './Section'

describe('Section', () => {
  it('renders the binary index, counter and an accessible region', () => {
    render(<Section id="work" index={3} total={7} label="Highlights" title="Highlights." />)

    expect(screen.getByRole('region', { name: 'Highlights.' })).toHaveAttribute('id', 'work')
    expect(
      screen.getByText('0011 — Highlights', { selector: '.visually-hidden' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Section 3 of 7')).toHaveTextContent('03 / 07')
  })

  it('omits optional slots when they are not provided', () => {
    const { container } = render(<Section id="x" index={1} total={1} label="L" title="T" />)
    expect(container.querySelector('.aside')).toBeNull()
    expect(container.querySelector('.body')).toBeNull()
  })

  it('names the region by its label when the section lays out its own headings', () => {
    render(<Section id="c" index={7} total={7} label="Why me" />)
    expect(screen.getByRole('region', { name: 'Why me' })).toBeInTheDocument()
  })
})
