import { findProject } from '@/entities/project'
import { CaseStudyPage } from '@/pages/case-study'
import { pageMeta } from '@/shared/lib/seo'

import type { Route } from './+types/case-study'

export const meta = ({ params }: Route.MetaArgs) => {
  const project = findProject(params.slug)
  return project
    ? pageMeta({ title: `${project.name} case study`, description: project.what })
    : pageMeta({ title: 'Case not found', description: 'This case study does not exist.' })
}

export default CaseStudyPage
