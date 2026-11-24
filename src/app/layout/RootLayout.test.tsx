import { render, screen } from '@testing-library/react'
import { createRoutesStub } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CvPage } from '@/pages/cv'
import { HomePage } from '@/pages/home'
import { mockMatchMedia } from '@/shared/lib/test-utils'

import ContentLayout from './ContentLayout'
import { RootLayout } from './RootLayout'

const Stub = createRoutesStub([
  {
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { Component: ContentLayout, children: [{ path: '/cv', Component: CvPage }] },
    ],
  },
])

beforeEach(() => {
  mockMatchMedia({})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

describe('RootLayout', () => {
  it('puts content pages inside header and footer, over the background rain', async () => {
    render(<Stub initialEntries={['/cv']} />)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ilya Taldykin' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(document.querySelector('canvas[aria-hidden="true"]')).not.toBeNull()
  })

  it('offers a skip link to the main content', async () => {
    render(<Stub initialEntries={['/cv']} />)
    const skip = await screen.findByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveAttribute('href', `#${screen.getByRole('main').id}`)
  })

  it('shows the landing as slides with the header on the first and the footer on the last', async () => {
    render(<Stub initialEntries={['/']} />)
    const slides = await screen.findAllByRole('banner')
    const slide = slides[0]!.closest('[data-slide]')
    expect(slide?.getAttribute('data-slide')).toBe('top')
    expect(
      screen.getByRole('contentinfo').closest('[data-slide]')?.getAttribute('data-slide'),
    ).toBe('contact')
  })
})
