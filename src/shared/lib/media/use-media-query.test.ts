import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { mockMatchMedia } from '@/shared/lib/test-utils'

import { MEDIA, useFinePointer, useMediaQuery } from './use-media-query'

describe('useMediaQuery', () => {
  it('reflects the current match and reacts to changes', () => {
    const media = mockMatchMedia({ [MEDIA.finePointer]: false })
    const { result } = renderHook(() => useFinePointer())
    expect(result.current).toBe(false)

    act(() => {
      media.set(MEDIA.finePointer, true)
    })
    expect(result.current).toBe(true)
  })

  it('falls back to false when matchMedia is missing', () => {
    mockMatchMedia(null)
    const { result } = renderHook(() => useMediaQuery('(min-width: 1px)'))
    expect(result.current).toBe(false)
  })
})
