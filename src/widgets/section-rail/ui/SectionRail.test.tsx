import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { SectionRail } from './SectionRail'

type Callback = (entries: { isIntersecting: boolean; target: Element }[]) => void
let trigger: Callback = () => undefined

afterEach(() => {
  vi.unstubAllGlobals()
})

const sections = [
  { id: 'one', label: 'One' },
  { id: 'two', label: 'Two' },
]

describe('SectionRail', () => {
  it('links every section by its binary index', () => {
    render(<SectionRail sections={sections} />)
    expect(screen.getByRole('link', { name: /One\s*0001/ })).toHaveAttribute('href', '#one')
    expect(screen.getByRole('link', { name: /Two\s*0010/ })).toHaveAttribute('href', '#two')
  })

  it('marks the section in the middle of the screen as current', () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: Callback) {
          trigger = callback
        }
        observe() {
          // Intersections are triggered by hand below.
        }
        disconnect() {
          // Nothing to clean up in the stub.
        }
      },
    )
    document.body.innerHTML = '<section id="one"></section><section id="two"></section>'
    render(<SectionRail sections={sections} />)
    expect(screen.getByRole('link', { name: /One/ })).toHaveAttribute('aria-current', 'true')

    act(() => {
      trigger([{ isIntersecting: true, target: document.getElementById('two')! }])
    })
    expect(screen.getByRole('link', { name: /Two/ })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: /One/ })).not.toHaveAttribute('aria-current')
  })
})
