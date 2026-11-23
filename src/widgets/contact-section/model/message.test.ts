import { describe, expect, it } from 'vitest'

import { buildMessage, mailtoHref, typedParts } from './message'

const message = buildMessage('Ilya', 'a lead')

describe('buildMessage', () => {
  it('weaves the team need into a short note and marks it', () => {
    expect(message.text).toBe(
      "Hi Ilya, we're looking for a lead. Do you have time for a short call this week?",
    )
    expect(message.text.slice(...message.highlight)).toBe('a lead')
  })
})

describe('typedParts', () => {
  it('shows nothing before typing starts', () => {
    expect(typedParts(message, 0)).toEqual({ before: '', highlight: '', after: '', done: false })
  })

  it('splits a half-typed highlight correctly', () => {
    const start = message.highlight[0]
    expect(typedParts(message, start + 3)).toMatchObject({ highlight: 'a l', after: '' })
  })

  it('is done once every character is typed', () => {
    const parts = typedParts(message, message.text.length)
    expect(parts.before + parts.highlight + parts.after).toBe(message.text)
    expect(parts.done).toBe(true)
  })
})

describe('mailtoHref', () => {
  it('encodes subject and body', () => {
    expect(mailtoHref('a@b.co', 'Hi there', "we're & co")).toBe(
      "mailto:a@b.co?subject=Hi%20there&body=we're%20%26%20co",
    )
  })
})
