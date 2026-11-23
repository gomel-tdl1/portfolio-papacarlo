import { render, screen } from '@testing-library/react'
import { createRoutesStub } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CvPage } from '@/pages/cv'
import { HomePage } from '@/pages/home'
import { mockMatchMedia } from '@/shared/lib/test-utils'

import { RootLayout } from './RootLayout'

const Stub = createRoutesStub([
  {
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: '/cv', Component: CvPage },
    ],
  },
])

beforeEach(() => {
  mockMatchMedia({})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

describe('RootLayout', () => {
  it('wraps every page in header, main, footer and the background rain', async () => {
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
    render(<Stub initialEntries={['/']} />)
    const skip = await screen.findByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveAttribute('href', `#${screen.getByRole('main').id}`)
  })
})
