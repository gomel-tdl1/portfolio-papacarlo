import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { mockMatchMedia } from '@/shared/lib/test-utils'

import { HomePage } from './HomePage'

const renderHome = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  )

const slides = () => Array.from(document.querySelectorAll('[data-slide]'))
const activeSlide = () =>
  document.querySelector('[data-slide][data-active]')?.getAttribute('data-slide')

beforeEach(() => {
  mockMatchMedia({})
  // No canvas in jsdom: transitions skip straight to the result.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  window.location.hash = ''
})

describe('HomePage', () => {
  it('renders the hero and six numbered sections, one slide each, in design order', () => {
    renderHome()
    expect(screen.getByRole('heading', { level: 1, name: 'Ilya Taldykin' })).toBeInTheDocument()
    expect(slides().map((s) => s.getAttribute('data-slide'))).toEqual([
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

  it('shows one slide at a time and keeps the others out of the tab order', () => {
    renderHome()
    expect(activeSlide()).toBe('top')
    expect(slides().filter((s) => s.hasAttribute('inert'))).toHaveLength(6)
  })

  it('flips to the next slide with the keyboard', async () => {
    renderHome()
    await act(async () => {
      fireEvent.keyDown(window, { key: 'PageDown' })
      await Promise.resolve()
    })
    expect(activeSlide()).toBe('expertise')
    expect(window.location.hash).toBe('#expertise')
  })

  it('flips to the slide a section link points to', async () => {
    renderHome()
    await act(async () => {
      fireEvent.click(screen.getByRole('link', { name: /Experience\s*0101/ }))
      await Promise.resolve()
    })
    expect(activeSlide()).toBe('experience')
  })
})
