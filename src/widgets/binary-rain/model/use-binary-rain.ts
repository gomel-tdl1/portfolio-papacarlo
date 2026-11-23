import type { RefObject } from 'react'
import { useEffect } from 'react'

import { hexToRgb } from '@/shared/lib/color'
import { readCssVar } from '@/shared/lib/css'

import type { RainConfig } from '../config/rain-config'
import { RAIN_FALLBACK_TOKENS } from '../config/rain-config'
import { renderRainFrame } from '../lib/render-rain'
import type { Point } from './glyph-style'
import { createRainColumns } from './rain-columns'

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
    const ground = hexToRgb(token('--color-ground'))
    const fontFamily = token('--font-mono')

    let width = 0
    let height = 0
    let columns = createRainColumns(0, 0, config)
    let pointer: Point | null = null
    let frameId = 0

    const paint = (ticks: number) => {
      renderRainFrame(ctx, columns, ticks, {
        width,
        height,
        ground,
        fontFamily,
        pointer,
        palette,
        config,
      })
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      columns = createRainColumns(width, height, config)
      // Build up trails off-screen so the first visible frame already looks like rain.
      for (let i = 0; i < config.warmupTicks; i++) paint(1)
    }

    const onPointerMove = (event: PointerEvent) => {
      pointer = event.pointerType === 'mouse' ? { x: event.clientX, y: event.clientY } : null
    }
    const onPointerLeave = () => {
      pointer = null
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
        const elapsed = Math.min(now - last, MAX_FRAME_MS)
        last = now
        paint(elapsed / config.tickMs)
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
