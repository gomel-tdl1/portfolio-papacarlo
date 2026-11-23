import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MEDIA } from '@/shared/lib/media'
import { mockMatchMedia } from '@/shared/lib/test-utils'

import { BinaryRain } from './BinaryRain'

const fakeContext = {
  setTransform: vi.fn(),
  clearRect: vi.fn(),
  fillText: vi.fn(),
  font: '',
  fillStyle: '',
  textAlign: 'start',
  textBaseline: 'alphabetic',
}

const spyOnWindowListeners = () => vi.spyOn(window, 'addEventListener')
let addListenerSpy: ReturnType<typeof spyOnWindowListeners>

const pointerMoveListeners = () =>
  addListenerSpy.mock.calls.filter((call) => call[0] === 'pointermove').length

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    fakeContext as unknown as CanvasRenderingContext2D,
  )
  vi.stubGlobal(
    'requestAnimationFrame',
    vi.fn(() => 1),
  )
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  addListenerSpy = spyOnWindowListeners()
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('BinaryRain', () => {
  it('renders a decorative canvas hidden from assistive tech', () => {
    mockMatchMedia({})
    const { container } = render(<BinaryRain />)
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true')
  })

  it('follows the mouse only on devices with a fine pointer', () => {
    mockMatchMedia({ [MEDIA.finePointer]: true })
    render(<BinaryRain />)
    expect(pointerMoveListeners()).toBe(1)
  })

  it('ignores the pointer on touch devices', () => {
    mockMatchMedia({ [MEDIA.finePointer]: false })
    render(<BinaryRain />)
    expect(pointerMoveListeners()).toBe(0)
  })

  it('draws a single still frame and no loop when reduced motion is requested', () => {
    mockMatchMedia({ [MEDIA.reducedMotion]: true })
    render(<BinaryRain />)
    expect(requestAnimationFrame).not.toHaveBeenCalled()
    expect(fakeContext.clearRect).toHaveBeenCalled()
  })

  it('starts the animation loop and stops it on unmount', () => {
    mockMatchMedia({})
    const { unmount } = render(<BinaryRain />)
    expect(requestAnimationFrame).toHaveBeenCalled()
    unmount()
    expect(cancelAnimationFrame).toHaveBeenCalled()
  })

  it('does nothing when canvas 2D is unavailable', () => {
    mockMatchMedia({ [MEDIA.finePointer]: true })
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    expect(() => render(<BinaryRain />)).not.toThrow()
    expect(pointerMoveListeners()).toBe(0)
  })
})
