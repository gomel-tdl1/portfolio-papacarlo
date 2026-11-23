import type { z } from 'zod'

export class ContentError extends Error {
  override name = 'ContentError'
}

/**
 * Validates a content file against its schema. Content is checked when the module loads,
 * so a typo in a YAML file fails the build and the tests with a readable message instead
 * of rendering a broken page.
 */
export function parseContent<Schema extends z.ZodType>(
  schema: Schema,
  data: unknown,
  file: string,
): z.infer<Schema> {
  const result = schema.safeParse(data)
  if (result.success) return result.data

  const issues = result.error.issues
    .map((issue) => `  • ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n')
  throw new ContentError(`Invalid content in content/${file}:\n${issues}`)
}

/** First item of a content list that the schema guarantees is non-empty. */
export function firstItem<T>(items: readonly T[], file: string): T {
  const [first] = items
  if (first === undefined) throw new ContentError(`content/${file} must not be empty`)
  return first
}
