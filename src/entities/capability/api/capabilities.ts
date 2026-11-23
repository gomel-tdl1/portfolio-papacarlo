import raw from '@content/capabilities.yaml'

import { parseContent } from '@/shared/lib/content'

import type { Capability } from '../model/schema'
import { capabilitiesSchema } from '../model/schema'

export const CAPABILITIES: readonly Capability[] = parseContent(
  capabilitiesSchema,
  raw,
  'capabilities.yaml',
)
