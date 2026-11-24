import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MEDIA } from '@/shared/lib/media'
import { mockMatchMedia } from '@/shared/lib/test-utils'

import { ASSEMBLE_BOOT_SCRIPT, ASSEMBLE_PENDING_CLASS, cancelBootFailsafe } from './session'

const html = document.documentElement

/**
 * Executes the inline boot script in global scope, as the browser does with a classic
 * <script> (jsdom does not run inserted script elements by default).
 */
const runBootScript = () => {
  ;(0, eval)(ASSEMBLE_BOOT_SCRIPT)
}

beforeEach(() => {
  html.className = ''
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('boot script', () => {
  it('hides the page before first paint', () => {
    mockMatchMedia({})
    runBootScript()
    expect(html).toHaveClass(ASSEMBLE_PENDING_CLASS)
  })

  it('does nothing with reduced motion', () => {
    mockMatchMedia({ [MEDIA.reducedMotion]: true })
    runBootScript()
    expect(html).not.toHaveClass(ASSEMBLE_PENDING_CLASS)
  })

  it('reveals the page by itself if the app never starts', () => {
    mockMatchMedia({})
    runBootScript()
    vi.runAllTimers()
    expect(html).not.toHaveClass(ASSEMBLE_PENDING_CLASS)
  })

  it('hands over to the app without the failsafe firing later', () => {
    mockMatchMedia({})
    runBootScript()
    cancelBootFailsafe()
    html.classList.add('marker')
    vi.runAllTimers()
    expect(html).not.toHaveClass(ASSEMBLE_PENDING_CLASS)
    expect(html).toHaveClass('marker')
  })
})
