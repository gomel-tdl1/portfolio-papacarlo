import raw from '@content/principles.yaml'

import { parseContent } from '@/shared/lib/content'

import type { Principle } from '../model/schema'
import { principlesSchema } from '../model/schema'

export const PRINCIPLES: readonly Principle[] = parseContent(
  principlesSchema,
  raw,
  'principles.yaml',
)
