import type { AssembleTargets, GlyphMask, Rect } from './cells'
import type { AssembleConfig } from './config'

/** Marks an element as a solid shape (a rule, a dot, a button) that assembles as a block. */
export const SOLID_ATTR = 'data-solid'

const ALPHA_THRESHOLD = 90

type Relative = (rect: DOMRect) => Rect

export function applyTextTransform(text: string, transform: string): string {
  if (transform === 'uppercase') return text.toUpperCase()
  if (transform === 'lowercase') return text.toLowerCase()
  if (transform === 'capitalize') return text.replace(/\b\p{L}/gu, (c) => c.toUpperCase())
  return text
}

const union = (rects: readonly Rect[]): Rect => ({
  left: Math.min(...rects.map((r) => r.left)),
  top: Math.min(...rects.map((r) => r.top)),
  right: Math.max(...rects.map((r) => r.right)),
  bottom: Math.max(...rects.map((r) => r.bottom)),
})

/**
 * Rasterises one large text node word by word (so wrapped lines stay exact) into an offscreen
 * canvas, and exposes a hit test on its pixels.
 */
function createTextMask(
  node: Text,
  style: CSSStyleDeclaration,
  relative: Relative,
): GlyphMask | null {
  const text = node.textContent
  const words: { word: string; rect: Rect }[] = []
  for (const match of text.matchAll(/\S+/g)) {
    const range = document.createRange()
    range.setStart(node, match.index)
    range.setEnd(node, match.index + match[0].length)
    const word = applyTextTransform(match[0], style.textTransform)
    for (const r of range.getClientRects()) words.push({ word, rect: relative(r) })
  }
  if (words.length === 0) return null

  const bounds = union(words.map((w) => w.rect))
  const width = Math.ceil(bounds.right - bounds.left)
  const height = Math.ceil(bounds.bottom - bounds.top)
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!ctx || width <= 0 || height <= 0) return { rect: bounds, hit: () => true }

  ctx.canvas.width = width
  ctx.canvas.height = height
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
  ctx.fillStyle = '#fff'
  const metrics = ctx.measureText('Hg')
  const ascent = metrics.fontBoundingBoxAscent
  const lineBox = ascent + metrics.fontBoundingBoxDescent

  for (const { word, rect } of words) {
    const baseline = rect.top - bounds.top + (rect.bottom - rect.top - lineBox) / 2 + ascent
    ctx.fillText(word, rect.left - bounds.left, baseline)
  }
  const alpha = ctx.getImageData(0, 0, width, height).data

  return {
    rect: bounds,
    hit(x, y, w, h) {
      const x0 = Math.floor(x - bounds.left)
      const y0 = Math.floor(y - bounds.top)
      for (let yy = Math.max(0, y0); yy < y0 + h && yy < height; yy++) {
        for (let xx = Math.max(0, x0); xx < x0 + w && xx < width; xx += 2) {
          if ((alpha[(yy * width + xx) * 4 + 3] ?? 0) > ALPHA_THRESHOLD) return true
        }
      }
      return false
    },
  }
}

/** Measures everything visible inside `root`: text lines, large text masks and solid shapes. */
export function collectTargets(
  root: HTMLElement,
  config: Pick<AssembleConfig, 'largeTextPx'>,
): AssembleTargets {
  const origin = root.getBoundingClientRect()
  const relative: Relative = (r) => ({
    left: r.left - origin.left,
    top: r.top - origin.top,
    right: r.right - origin.left,
    bottom: r.bottom - origin.top,
  })

  const rects: Rect[] = []
  const masks: GlyphMask[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text
    const parent = text.parentElement
    if (!parent || !text.textContent.trim()) continue

    const style = getComputedStyle(parent)
    if (Number.parseFloat(style.fontSize) >= config.largeTextPx) {
      const mask = createTextMask(text, style, relative)
      if (mask) masks.push(mask)
      continue
    }
    const range = document.createRange()
    range.selectNodeContents(text)
    for (const r of range.getClientRects()) rects.push(relative(r))
  }

  for (const element of root.querySelectorAll(`[${SOLID_ATTR}]`)) {
    rects.push(relative(element.getBoundingClientRect()))
  }

  return { width: origin.width, height: origin.height, rects, masks }
}
