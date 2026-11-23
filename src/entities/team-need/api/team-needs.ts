import raw from '@content/needs.yaml'

import { parseContent } from '@/shared/lib/content'

import type { TeamNeed } from '../model/schema'
import { teamNeedsSchema } from '../model/schema'

export const TEAM_NEEDS: readonly TeamNeed[] = parseContent(teamNeedsSchema, raw, 'needs.yaml')
