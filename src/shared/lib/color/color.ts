export interface Rgb {
  readonly r: number
  readonly g: number
  readonly b: number
}

const HEX_PATTERN = /^#?([\da-f]{3}|[\da-f]{6})$/i

export function hexToRgb(hex: string): Rgb {
  const match = HEX_PATTERN.exec(hex.trim())
  if (!match?.[1]) {
    throw new TypeError(`Expected a hex colour like #00ff41, got "${hex}"`)
  }
  const digits =
    match[1].length === 3 ? Array.from(match[1], (digit) => digit + digit).join('') : match[1]
  const value = Number.parseInt(digits, 16)
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 }
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Linear blend between two colours; `amount` 0 returns `from`, 1 returns `to`. */
export function mixRgb(from: Rgb, to: Rgb, amount: number): Rgb {
  const t = clamp01(amount)
  return {
    r: Math.round(from.r + (to.r - from.r) * t),
    g: Math.round(from.g + (to.g - from.g) * t),
    b: Math.round(from.b + (to.b - from.b) * t),
  }
}

export function toRgba({ r, g, b }: Rgb, alpha: number): string {
  return `rgba(${r},${g},${b},${clamp01(alpha).toFixed(3)})`
}
