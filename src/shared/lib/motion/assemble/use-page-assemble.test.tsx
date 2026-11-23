import { render, waitFor } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MEDIA } from '@/shared/lib/media'
import { mockMatchMedia } from '@/shared/lib/test-utils'

import { isAssembled, markAssembled } from './session'
import { usePageAssemble } from './use-page-assemble'

function Page({ path }: { path: string }) {
  const ref = useRef<HTMLDivElement>(null)
  usePageAssemble(ref, path)
  return (
    <div ref={ref} data-testid="root">
      content
    </div>
  )
}

const root = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-testid="root"]')!

/** Keeps the effect waiting for web fonts, i.e. paused right after hiding the page. */
const holdFonts = () => {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: new Promise(() => undefined) },
  })
}

afterEach(() => {
  Reflect.deleteProperty(document, 'fonts')
})

beforeEach(() => {
  sessionStorage.clear()
  mockMatchMedia({})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

describe('usePageAssemble', () => {
  it('hides a page that has not assembled yet', () => {
    holdFonts()
    const { container } = render(<Page path="/" />)
    expect(root(container).style.clipPath).toMatch(/100%/)
  })

  it('shows the page straight away when it already assembled in this session', () => {
    markAssembled('/')
    const { container } = render(<Page path="/" />)
    expect(root(container).style.clipPath).toBe('')
  })

  it('never plays with reduced motion', () => {
    mockMatchMedia({ [MEDIA.reducedMotion]: true })
    const { container } = render(<Page path="/" />)
    expect(root(container).style.clipPath).toBe('')
    expect(isAssembled('/')).toBe(false)
  })

  it('reveals and remembers the page when canvas is unavailable', async () => {
    const { container } = render(<Page path="/cv" />)
    await waitFor(() => {
      expect(isAssembled('/cv')).toBe(true)
    })
    expect(root(container).style.clipPath).toBe('')
  })

  it('reveals the page if it unmounts mid-animation', () => {
    holdFonts()
    const { container, unmount } = render(<Page path="/" />)
    const element = root(container)
    unmount()
    expect(element.style.clipPath).toBe('')
  })
})
