import raw from '@content/experience.yaml'

import { parseContent } from '@/shared/lib/content'

import type { Job } from '../model/schema'
import { jobsSchema } from '../model/schema'

export const JOBS: readonly Job[] = parseContent(jobsSchema, raw, 'experience.yaml')
