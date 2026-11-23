import { render, waitFor } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MEDIA } from '@/shared/lib/media'
import { mockMatchMedia } from '@/shared/lib/test-utils'

import { isAssembled, markAssembled } from './session'
import { shouldTrigger, usePageAssemble } from './use-page-assemble'

function Page({ path }: { path: string }) {
  const ref = useRef<HTMLDivElement>(null)
  usePageAssemble(ref, path)
  return (
    <div ref={ref}>
      <section data-assemble="" data-testid="a">
        first
      </section>
      <section data-assemble="" data-testid="b">
        second
      </section>
    </div>
  )
}

const unit = (container: HTMLElement, id: string) =>
  container.querySelector<HTMLElement>(`[data-testid="${id}"]`)!

/** Keeps the effect waiting for web fonts, i.e. paused right after hiding the page. */
const holdFonts = () => {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: new Promise(() => undefined) },
  })
}

afterEach(() => {
  Reflect.deleteProperty(document, 'fonts')
  vi.unstubAllGlobals()
})

beforeEach(() => {
  sessionStorage.clear()
  mockMatchMedia({})
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

describe('usePageAssemble', () => {
  it('hides every section that has not assembled yet', () => {
    holdFonts()
    const { container } = render(<Page path="/" />)
    expect(unit(container, 'a').style.clipPath).toMatch(/100%/)
    expect(unit(container, 'b').style.clipPath).toMatch(/100%/)
  })

  it('shows the page straight away when it already assembled in this session', () => {
    markAssembled('/')
    const { container } = render(<Page path="/" />)
    expect(unit(container, 'a').style.clipPath).toBe('')
  })

  it('never plays with reduced motion', () => {
    mockMatchMedia({ [MEDIA.reducedMotion]: true })
    const { container } = render(<Page path="/" />)
    expect(unit(container, 'b').style.clipPath).toBe('')
    expect(isAssembled('/')).toBe(false)
  })

  it('reveals each section and remembers the page once all of them are done', async () => {
    // jsdom has no layout: pretend every section fills the screen.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      top: 0,
      bottom: 768,
      height: 768,
    } as DOMRect)
    const { container } = render(<Page path="/cv" />)
    await waitFor(() => {
      expect(isAssembled('/cv')).toBe(true)
    })
    expect(unit(container, 'a').style.clipPath).toBe('')
    expect(unit(container, 'b').style.clipPath).toBe('')
  })

  it('reveals everything if it unmounts mid-animation', () => {
    holdFonts()
    const { container, unmount } = render(<Page path="/" />)
    const element = unit(container, 'b')
    unmount()
    expect(element.style.clipPath).toBe('')
  })
})

describe('shouldTrigger', () => {
  const box = (top: number, height: number) => ({ top, bottom: top + height, height })

  it('starts once 30 % of the element is on screen', () => {
    expect(shouldTrigger(box(800, 500), 900, 0.3)).toBe(false) // 100 px visible
    expect(shouldTrigger(box(700, 500), 900, 0.3)).toBe(true) // 200 px visible
  })

  it('starts a tall element once it fills half the screen', () => {
    expect(shouldTrigger(box(440, 3000), 900, 0.3)).toBe(true)
    expect(shouldTrigger(box(500, 3000), 900, 0.3)).toBe(false)
  })

  it('never starts while off screen', () => {
    expect(shouldTrigger(box(900, 500), 900, 0.3)).toBe(false)
    expect(shouldTrigger(box(-600, 500), 900, 0.3)).toBe(false)
  })
})
