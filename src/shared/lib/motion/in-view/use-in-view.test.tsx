import { act, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useInView } from './use-in-view'

type Callback = (entries: { isIntersecting: boolean }[]) => void
let trigger: Callback = () => undefined
const disconnect = vi.fn()

function Probe({ once = true }: { once?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once })
  return <div ref={ref}>{inView ? 'in' : 'out'}</div>
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const stubObserver = () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: Callback) {
        trigger = callback
      }
      observe() {
        // The test triggers intersections by hand.
      }
      disconnect = disconnect
    },
  )
}

describe('useInView', () => {
  it('turns true when the element enters the viewport and stays true with once', () => {
    stubObserver()
    render(<Probe />)
    expect(screen.getByText('out')).toBeInTheDocument()
    act(() => {
      trigger([{ isIntersecting: true }])
    })
    expect(screen.getByText('in')).toBeInTheDocument()
    expect(disconnect).toHaveBeenCalled()
  })

  it('follows visibility both ways without once', () => {
    stubObserver()
    render(<Probe once={false} />)
    act(() => {
      trigger([{ isIntersecting: true }])
    })
    act(() => {
      trigger([{ isIntersecting: false }])
    })
    expect(screen.getByText('out')).toBeInTheDocument()
  })

  it('treats everything as visible where IntersectionObserver is missing', async () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Probe />)
    expect(await screen.findByText('in')).toBeInTheDocument()
  })
})
