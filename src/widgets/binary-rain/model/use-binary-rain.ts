import type { RefObject } from 'react'
import { useEffect } from 'react'

import { hexToRgb } from '@/shared/lib/color'
import { readCssVar } from '@/shared/lib/css'

import type { RainConfig } from '../config/rain-config'
import { RAIN_FALLBACK_TOKENS } from '../config/rain-config'
import { renderRain } from '../lib/render-rain'
import type { Point } from './glyph-style'
import { createPointerTrail, decayPointerTrail, stampPointerTrail } from './pointer-trail'
import { createRainGrid, stepRainGrid } from './rain-grid'

interface Options {
  config: RainConfig
  /** Track the mouse and light up nearby glyphs. Desktop only. */
  interactive: boolean
  /** Run the animation loop; when false a single still frame is drawn (reduced motion). */
  animated: boolean
}

/** Longest simulated step, so a backgrounded tab does not jump the rain when it returns. */
const MAX_FRAME_MS = 100
const MAX_PIXEL_RATIO = 2

const token = (name: keyof typeof RAIN_FALLBACK_TOKENS) =>
  readCssVar(name) || RAIN_FALLBACK_TOKENS[name]

export function useBinaryRain(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { config, interactive, animated }: Options,
): void {
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const palette = {
      base: hexToRgb(token('--color-steel')),
      accent: hexToRgb(token('--color-accent')),
    }
    const fontFamily = token('--font-mono')

    let width = 0
    let height = 0
    let grid = createRainGrid(0, 0, config)
    let trail = createPointerTrail(0, 0, config.cellSize)
    let pointer: Point | null = null
    let lastPointer: Point | null = null
    let frameId = 0

    const paint = (now: number) => {
      renderRain(ctx, grid, { now, width, height, fontFamily, trail, palette, config })
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      grid = createRainGrid(width, height, config)
      trail = createPointerTrail(width, height, config.cellSize)
      // Simulate a few seconds back in time so the first frame already has trails.
      const now = performance.now()
      for (let i = config.warmupTicks; i > 0; i--) {
        stepRainGrid(grid, now - i * config.tickMs, config.tickMs, config)
      }
      paint(now)
    }

    const onPointerMove = (event: PointerEvent) => {
      pointer = event.pointerType === 'mouse' ? { x: event.clientX, y: event.clientY } : null
    }
    const onPointerLeave = () => {
      pointer = null
      lastPointer = null
    }

    resize()
    window.addEventListener('resize', resize)
    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onPointerLeave)
      window.addEventListener('blur', onPointerLeave)
    }

    if (animated) {
      let last = performance.now()
      const frame = (now: number) => {
        const dt = Math.min(now - last, MAX_FRAME_MS)
        last = now
        stepRainGrid(grid, now, dt, config)
        decayPointerTrail(trail, dt, config.pointerTrailHalfLifeMs)
        if (pointer) {
          stampPointerTrail(trail, lastPointer, pointer, config.pointerRadius)
          lastPointer = pointer
        }
        paint(now)
        frameId = requestAnimationFrame(frame)
      }
      frameId = requestAnimationFrame(frame)
    }

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
    }
  }, [canvasRef, config, interactive, animated])
}
