import raw from '@content/side-projects.yaml'

import { parseContent } from '@/shared/lib/content'

import type { SideProject } from '../model/schema'
import { sideProjectsSchema } from '../model/schema'

const content = parseContent(sideProjectsSchema, raw, 'side-projects.yaml')

export const SIDE_PROJECTS: readonly SideProject[] = content.projects
export const TOOLS: readonly string[] = content.tools
