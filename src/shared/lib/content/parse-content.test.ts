import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { ContentError, parseContent } from './parse-content'

const schema = z.object({ title: z.string().min(1), items: z.array(z.string()) })

describe('parseContent', () => {
  it('returns typed data when the content is valid', () => {
    expect(parseContent(schema, { title: 'Hi', items: ['a'] }, 'x.yaml')).toEqual({
      title: 'Hi',
      items: ['a'],
    })
  })

  it('names the file and every broken field', () => {
    expect(() => parseContent(schema, { title: '', items: [1] }, 'x.yaml')).toThrow(ContentError)
    try {
      parseContent(schema, { title: '', items: [1] }, 'x.yaml')
    } catch (error) {
      expect(String(error)).toContain('content/x.yaml')
      expect(String(error)).toContain('title')
      expect(String(error)).toContain('items.0')
    }
  })
})
