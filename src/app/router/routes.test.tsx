import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { mockMatchMedia } from '@/shared/lib/test-utils'

import { routes } from './routes'

const renderAt = (path: string) =>
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)

beforeEach(() => {
  mockMatchMedia({})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

describe('routes', () => {
  it('wraps every page in the shared layout', () => {
    renderAt('/cv')
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'CV.' })).toBeInTheDocument()
    expect(document.querySelector('canvas[aria-hidden="true"]')).not.toBeNull()
  })

  it('renders the landing at /', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Ilya Taldykin' })).toBeInTheDocument()
  })

  it('passes the slug to the case study page', () => {
    renderAt('/work/arkada')
    expect(screen.getByRole('heading', { level: 1, name: 'Case: arkada' })).toBeInTheDocument()
  })

  it('shows a 404 for unknown paths', () => {
    renderAt('/nope')
    expect(screen.getByRole('heading', { level: 1, name: /not found/ })).toBeInTheDocument()
  })
})
