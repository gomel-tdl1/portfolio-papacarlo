import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { SectionRail } from './SectionRail'

const sections = [
  { id: 'one', label: 'One' },
  { id: 'two', label: 'Two' },
]

describe('SectionRail', () => {
  it('links every section by its binary index and marks the current one', () => {
    render(<SectionRail sections={sections} activeId="two" />)
    expect(screen.getByRole('link', { name: /One\s*0001/ })).toHaveAttribute('href', '#one')
    expect(screen.getByRole('link', { name: /Two\s*0010/ })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: /One/ })).not.toHaveAttribute('aria-current')
  })
})
