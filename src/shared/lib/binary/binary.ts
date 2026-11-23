/**
 * Formats a 1-based position as a fixed-width binary label, e.g. 2 → "0010".
 * Used for the section indexes that are part of the visual language of the site.
 */
export function toBinaryIndex(value: number, width = 4): string {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`Binary index must be a non-negative integer, got ${value}`)
  }
  return value.toString(2).padStart(width, '0')
}

/** Formats a counter value with a leading zero, e.g. 2 → "02". */
export function toCounter(value: number, width = 2): string {
  return String(value).padStart(width, '0')
}

/** Encodes text as space-separated 8-bit binary bytes, e.g. "IT" → "01001001 01010100". */
export function toBinaryBytes(text: string): string {
  return Array.from(text, (char) => toBinaryIndex(char.charCodeAt(0), 8)).join(' ')
}
