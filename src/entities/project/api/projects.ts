import raw from '@content/projects.yaml'

import { parseContent } from '@/shared/lib/content'

import type { Project } from '../model/schema'
import { projectsSchema } from '../model/schema'

const content = parseContent(projectsSchema, raw, 'projects.yaml')

export const PROJECTS_INTRO = content.intro
export const PROJECTS: readonly Project[] = content.projects
export const ALSO_BUILT: readonly string[] = content.alsoBuilt

export const findProject = (slug: string): Project | undefined =>
  PROJECTS.find((project) => project.slug === slug)
