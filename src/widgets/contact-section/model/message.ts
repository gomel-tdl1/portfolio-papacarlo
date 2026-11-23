export interface Message {
  text: string
  /** [start, end) of the part that names what the team needs. */
  highlight: readonly [number, number]
}

/** The prefilled note a visitor can send, built around what their team needs. */
export function buildMessage(firstName: string, ask: string): Message {
  const before = `Hi ${firstName}, we're looking for `
  const after = '. Do you have time for a short call this week?'
  return { text: before + ask + after, highlight: [before.length, before.length + ask.length] }
}

/** The first `typed` characters of a message, split around the highlighted part. */
export function typedParts({ text, highlight }: Message, typed: number) {
  const shown = text.slice(0, Math.max(0, typed))
  const [start, end] = highlight
  return {
    before: shown.slice(0, start),
    highlight: shown.slice(start, end),
    after: shown.slice(end),
    done: typed >= text.length,
  }
}

export function mailtoHref(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
