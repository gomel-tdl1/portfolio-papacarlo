/**
 * Text part-way through decoding: characters before `revealed` are final, the rest are
 * random 0/1. Spaces stay spaces so the shape of the label is readable from the start.
 */
export function scramble(text: string, revealed: number, random: () => number = Math.random) {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const char = text.charAt(i)
    out += i < revealed || char === ' ' ? char : random() < 0.5 ? '0' : '1'
  }
  return out
}
