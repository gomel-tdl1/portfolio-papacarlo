import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SectionNav } from './SectionNav'

const sections = [
  { id: 'one', label: 'One' },
  { id: 'two', label: 'Two' },
  { id: 'three', label: 'Three' },
]

describe('SectionNav', () => {
  it('names where you are on the trigger, which opens the panel', () => {
    render(<SectionNav sections={sections} current={1} />)
    const trigger = screen.getByRole('button', { name: 'Sections: Two, 2 of 3' })
    const panel = document.getElementById(trigger.getAttribute('popovertarget') ?? '')
    expect(panel).toHaveAttribute('popover', 'auto')
    expect(panel).toHaveAttribute('aria-label', 'Sections')
  })

  it('links every section by its binary index and marks the current one', () => {
    render(<SectionNav sections={sections} current={1} />)
    const link = (name: RegExp) => screen.getByRole('link', { name, hidden: true })
    expect(link(/0001\s*One/)).toHaveAttribute('href', '#one')
    expect(link(/0010\s*Two/)).toHaveAttribute('aria-current', 'true')
    expect(link(/0011\s*Three/)).not.toHaveAttribute('aria-current')
  })
})
