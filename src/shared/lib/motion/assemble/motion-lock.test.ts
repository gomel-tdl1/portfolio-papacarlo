import { describe, expect, it } from 'vitest'

import { isMotionBusy, withMotion } from './motion-lock'

describe('withMotion', () => {
  it('runs one transition at a time and drops the ones that come in meanwhile', async () => {
    const order: string[] = []
    let release: () => void = () => undefined
    const first = withMotion(
      () =>
        new Promise<void>((resolve) => {
          order.push('first')
          release = resolve
        }),
    )
    expect(isMotionBusy()).toBe(true)
    await withMotion(() => {
      order.push('second')
      return Promise.resolve()
    })
    release()
    await first
    expect(order).toEqual(['first'])
    expect(isMotionBusy()).toBe(false)
  })

  it('frees the lock even when a transition fails', async () => {
    await expect(withMotion(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom')
    expect(isMotionBusy()).toBe(false)
  })
})
