import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { PRINCIPLES } from '@/entities/principle'

import { PrinciplesSection } from './PrinciplesSection'

const toggles = () => screen.getAllByRole('button')
const expanded = () => toggles().map((button) => button.getAttribute('aria-expanded'))

describe('PrinciplesSection', () => {
  it('lists every principle with the first one open', () => {
    render(<PrinciplesSection index={4} total={7} />)
    expect(toggles()).toHaveLength(PRINCIPLES.length)
    expect(expanded()).toEqual(PRINCIPLES.map((_, i) => String(i === 0)))
  })

  it('keeps one principle open at a time and closes it on a second tap', async () => {
    const user = userEvent.setup()
    render(<PrinciplesSection index={4} total={7} />)

    await user.click(toggles()[2]!)
    expect(expanded()).toEqual(PRINCIPLES.map((_, i) => String(i === 2)))

    await user.click(toggles()[2]!)
    expect(expanded().every((value) => value === 'false')).toBe(true)
  })

  it('points each toggle at the story it reveals', () => {
    render(<PrinciplesSection index={4} total={7} />)
    const first = toggles()[0]!
    const details = document.getElementById(first.getAttribute('aria-controls') ?? '')
    expect(details).toHaveTextContent(PRINCIPLES[0]!.example)
  })
})
