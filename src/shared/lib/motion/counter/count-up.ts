/** Splits "7 years" into a number to count and the text around it; null if there is none. */
export function splitNumber(text: string): { before: string; value: number; after: string } | null {
  const match = /^(\D*)(\d+)(.*)$/s.exec(text)
  if (!match) return null
  return { before: match[1] ?? '', value: Number(match[2]), after: match[3] ?? '' }
}

/** Ease-out-expo, the curve from the motion spec. */
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t))

/** Value shown `elapsed` ms into a count-up of `duration` ms. */
export function countAt(value: number, elapsed: number, duration: number): number {
  return Math.round(value * easeOutExpo(Math.min(1, Math.max(0, elapsed / duration))))
}
